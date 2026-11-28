import express from "express";
import compression from "compression";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Resend } from 'resend';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

let dbInstance: any = null;
function getFirestoreDb() {
  if (!dbInstance) {
    try {
      const configPath = path.join(process.cwd(), "firebase-applet-config.json");
      if (fs.existsSync(configPath)) {
        const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
        const firebaseApp = initializeApp(firebaseConfig);
        dbInstance = firebaseConfig.firestoreDatabaseId
          ? getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId)
          : getFirestore(firebaseApp);
      } else {
        console.warn("firebase-applet-config.json not found for backend.");
      }
    } catch (err) {
      console.error("Failed to initialize Firebase in server:", err);
    }
  }
  return dbInstance;
}

let resendClient: Resend | null = null;
function getResend() {
  if (!resendClient) {
    const key = process.env.RESEND_API_KEY;
    if (key) {
      resendClient = new Resend(key);
    }
  }
  return resendClient;
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  // Compress all responses for GTmetrix / speed optimization
  app.use(compression());

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Serve uploads directory
  app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

  // File Upload Endpoint
  app.post("/api/upload", async (req, res) => {
    try {
      const { fileName, fileType, base64 } = req.body;
      if (!fileName || !base64) {
        return res.status(400).json({ error: "Missing file name or content" });
      }

      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Sanitize filename to prevent directory traversal
      const safeName = `${Date.now()}_${path.basename(fileName)}`;
      const filePath = path.join(uploadsDir, safeName);
      
      const buffer = Buffer.from(base64, "base64");
      fs.writeFileSync(filePath, buffer);

      const fileUrl = `/uploads/${safeName}`;
      res.json({ success: true, url: fileUrl });
    } catch (err: any) {
      console.error("Upload error:", err);
      res.status(500).json({ error: "Failed to save file: " + err.message });
    }
  });

  // Robust Gemini content generation helper with self-healing fallback model
  async function generateContentWithFallback(params: any): Promise<any> {
    const primaryModel = params.model || "gemini-3.5-flash";
    const fallbackModel = "gemini-flash-latest";
    try {
      return await ai.models.generateContent(params);
    } catch (err: any) {
      console.warn(`Primary model ${primaryModel} failed. Retrying with fallback ${fallbackModel}. Error:`, err);
      try {
        const fallbackParams = { ...params, model: fallbackModel };
        return await ai.models.generateContent(fallbackParams);
      } catch (fallbackErr: any) {
        console.error(`Fallback model ${fallbackModel} also failed:`, fallbackErr);
        throw err; // throw original error if fallback also fails
      }
    }
  }

  // AI Chat Endpoint
  app.post("/api/ai/chat", async (req, res) => {
    const { message, history = [], packagesContext = "" } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const systemInstruction = `You are the 'Agility AI Assistant' for Agility Travels. You specialize in Umrah, Study Abroad, and Expo packages available on our webapp. Be professional, direct, and helpful. 
          
IMPORTANT: Only provide information about the packages available on the webapp. If the user asks about a package, use the following context to recommend the right package and provide a link to it. If the context does not contain relevant packages, politely inform the user that we do not have such packages currently but they can contact our support team.

AVAILABLE PACKAGES:
${packagesContext}`;

    try {
      try {
        const chat = ai.chats.create({
          model: "gemini-3.5-flash",
          history: history,
          config: { systemInstruction }
        });
        const response = await chat.sendMessage({ message: message });
        res.json({ success: true, text: response.text });
      } catch (err: any) {
        console.warn("Primary chat model failed. Retrying with fallback...", err);
        const chatFallback = ai.chats.create({
          model: "gemini-flash-latest",
          history: history,
          config: { systemInstruction }
        });
        const response = await chatFallback.sendMessage({ message: message });
        res.json({ success: true, text: response.text });
      }
    } catch (err: any) {
      console.error("Backend AI Chat Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate AI response" });
    }
  });

  // SEO AI Content Generator Endpoint
  app.post("/api/ai/seo-generate", async (req, res) => {
    try {
      const { topic, type, wordCount = 1000 } = req.body;
      
      if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
      }

      const prompt = `You are an expert SEO Specialist, Content Strategist, and AI Copywriter. Your task is to generate high-quality web content following strict topical mapping, semantic optimization, and exact length constraints.

Task: Generate optimized SEO content for a ${type} page focused on the primary keyword/topic: "${topic}".

STRICT INSTRUCTIONS:
1. Prompt Engineering for Topical Authority: Start the body content with a structured outline based on topical maps related to the core topic. Act as a cluster page and include natural sub-topics.
2. Semantic Content Writing: Write the content including closely related entities, LSI (Latent Semantic Indexing) terms, and semantic keywords to achieve a high relevance score.
3. Length Requirements: The body content MUST meet or exceed the specific word count target of exactly ${wordCount} words. This is a hard requirement. Expand thoroughly on each sub-topic.
4. On-Page Formatting: Generate an optimized H1 Heading (under 70 characters), a Title Tag (50-60 characters, containing the primary keyword), and a Meta Description (130-150 characters, persuasive, includes CTA and keyword).

Output a JSON response with the following structure exactly:
{
  "titleTag": "string",
  "metaDescription": "string",
  "h1Heading": "string",
  "content": "string (Rich markdown with H2/H3/H4 headings, paragraphs, and lists)"
}`;

      const response = await generateContentWithFallback({
        model: "gemini-3.5-pro",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7
        }
      });

      if (!response.text) throw new Error("No response generated.");
      
      const jsonResponse = JSON.parse(response.text);
      res.json({ success: true, data: jsonResponse });
    } catch (err: any) {
      console.error("SEO Generator Error:", err);
      res.status(500).json({ error: "Failed to generate SEO content: " + err.message });
    }
  });

  // AI Passport Extraction Endpoint
  app.post("/api/ai/extract-passport", async (req, res) => {
    const { base64Image, mimeType } = req.body;
    if (!base64Image || !mimeType) {
      return res.status(400).json({ error: "Missing image data or mimeType" });
    }

    try {
      const response = await generateContentWithFallback({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: base64Image,
                  mimeType: mimeType,
                },
              },
              {
                text: `Extract passenger details from this passport image. Be extremely precise. 
                Analyze the passport photo details carefully (especially the Machine Readable Zone (MRZ) at the bottom if visible).
                
                Required fields to extract:
                - Full Name (Exactly as shown, combining first, middle, and surnames appropriately)
                - Passport Number (Typically alphanumeric, check carefully)
                - Date of Birth (dob) in YYYY-MM-DD format
                - Gender (Male, Female, or Other)
                - Nationality (Country name, e.g. Pakistan, United States, Saudi Arabia, etc.)
                - Passport Expiry Date (passportExpiry) in YYYY-MM-DD format
                - Passport Issue Date (passportIssueDate) in YYYY-MM-DD format
                - Issuing Country (Country of issue, e.g. Pakistan, USA, etc.)

                Respond ONLY in JSON format.`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Full name of the passenger" },
              passportNumber: { type: Type.STRING, description: "Passport number" },
              dob: { type: Type.STRING, description: "Date of Birth (YYYY-MM-DD)" },
              gender: { type: Type.STRING, description: "Gender (Male, Female, or Other)" },
              nationality: { type: Type.STRING, description: "Nationality of the passenger" },
              passportExpiry: { type: Type.STRING, description: "Passport Expiry Date (YYYY-MM-DD)" },
              passportIssueDate: { type: Type.STRING, description: "Passport Issue Date (YYYY-MM-DD)" },
              issuingCountry: { type: Type.STRING, description: "Country that issued the passport" },
            },
            required: ["name", "passportNumber", "dob", "gender", "nationality", "passportExpiry"],
          },
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      res.json({ success: true, data: parsedData });
    } catch (err: any) {
      console.error("Backend Passport Extraction Error:", err);
      res.status(500).json({ error: err.message || "Failed to extract passport details" });
    }
  });

  // AI Generate Itinerary Endpoint
  app.post("/api/ai/generate-itinerary", async (req, res) => {
    const { packageName, packageType, duration, destinations = [] } = req.body;
    if (!packageName) {
      return res.status(400).json({ error: "Package name is required" });
    }

    try {
      const response = await generateContentWithFallback({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                text: `Generate a detailed day-by-day itinerary for a travel package.
                Package Name: ${packageName}
                Type: ${packageType}
                Duration: ${duration} Days
                Destinations: ${destinations.join(', ')}
                
                Format the output in clean Markdown with clear headings for each day. Include suggested activities, local food recommendations, and travel tips.`,
              },
            ],
          },
        ],
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Backend Itinerary Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate itinerary" });
    }
  });

  // AI Generate Personalized Itinerary Endpoint
  app.post("/api/ai/generate-personalized-itinerary", async (req, res) => {
    const { 
      packageName, 
      packageType, 
      duration, 
      startDate, 
      endDate, 
      passengers = [], 
      pace = "Balanced", 
      interest = "Sightseeing", 
      dietary = "Halal", 
      travelingWithKids = false,
      travelingWithElderly = false,
      extraNotes = "" 
    } = req.body;

    if (!packageName) {
      return res.status(400).json({ error: "Package name is required" });
    }

    try {
      const passengerNames = passengers.map((p: any) => p.name).join(", ");
      const passengerCount = passengers.length;
      
      const promptText = `Generate a high-quality, highly personalized day-by-day travel itinerary for a booked tour package.
      
      TRIP DETAILS:
      - Package Name: ${packageName}
      - Category/Type: ${packageType}
      - Duration: ${duration}
      - Planned Travel Dates: ${startDate ? `${startDate} to ${endDate || 'N/A'}` : 'Not specified'}
      - Passengers: ${passengerCount} traveler(s) (${passengerNames || 'Guest Traveler(s)'})
      
      PERSONALIZATION PREFERENCES:
      - Pace of Travel: ${pace} (e.g., Relaxed means fewer activities, plenty of rest; Intense means action-packed)
      - Primary Focus/Interest: ${interest} (tailor daytime activities to this preference)
      - Dietary Requirements: ${dietary} (provide dining/food recommendations matching this, e.g., suggesting specific cuisines or vegetarian spots)
      - Traveling with Kids: ${travelingWithKids ? "Yes" : "No"} (if yes, include kid-friendly activities, playgrounds, and stroller-friendly spots)
      - Traveling with Elderly: ${travelingWithElderly ? "Yes" : "No"} (if yes, prioritize accessibility, minimal walking, wheelchair tips, and comfortable rest intervals)
      - Special Requests/Notes: ${extraNotes || "None"}
      
      INSTRUCTIONS:
      1. Formulate a personalized day-by-day travel itinerary for the given duration. If travel dates are specified, calculate and display the actual calendar dates for each day (e.g., "Day 1: October 15, 2026 - Arrival & Welcome").
      2. For each day, divide activities into "Morning", "Afternoon", and "Evening" sections.
      3. Tailor recommendations specifically to the travelers' profile. For example:
         - If Umrah/Haj package, focus heavily on spiritual milestones, prayer timings, and sacred sites, combined with practical advice for kids/elderly if checked.
         - If Study Abroad package, blend campus/academic preparation and city exploration with student budget tips.
         - If EXPO/Corporate, include networking suggestions, trade-show navigation tips, and executive dining recommendations.
      4. Include a dedicated section for:
         - **Personalized Packing Essentials**: items tailored to their demographic (e.g., kids gear, elderly medication reminder, spiritual garments like Ihram, or business attire).
         - **Local Culinary Tips**: recommendations aligning with their dietary preference (${dietary}).
         - **Health & Comfort Safeguards**: tips on staying hydrated, navigating local transit, and managing the pace based on their profile.
      5. Output ONLY clean, modern, professionally structured Markdown. Do not include any meta-introductions or conversational filler at the start. Go straight into the itinerary.`;

      const response = await generateContentWithFallback({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              { text: promptText },
            ],
          },
        ],
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Backend Personalized Itinerary Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate personalized itinerary" });
    }
  });

  // AI Executive Insights Endpoint
  app.post("/api/ai/executive-insights", async (req, res) => {
    const { bookingsCount, totalRev, packagesCount, visasCount, categoriesBreakdown } = req.body;

    try {
      const response = await generateContentWithFallback({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                text: `You are the Lead Systems Intelligence AI at Agility Travels. Analyze these system metrics:
                - Confirmed/Pending Bookings: ${bookingsCount}
                - Total Dynamic/Base Revenue: PKR ${totalRev}
                - Running Services & Packages: ${packagesCount}
                - Active Visa Assistance Programs: ${visasCount}
                - Services active inventory: ${categoriesBreakdown}
                
                Provide a professional, highly strategic Executive Summary containing:
                1. **Market Signals**: Concise analysis of which category (Umrah, Study Abroad, EXPO, visa) is gaining traction based on inventory split and metrics.
                2. **Operational Recommendations**: Concrete business suggestions (e.g. optimizing flight/transport block-allocations, cross-promoting high-conversion categories, offering bundled options like EXPO travelers requiring Visas).
                3. **Predictive Performance Actionables**: Real-time suggestions to optimize booking completion rates.
                
                Format the output strictly as professionally styled clean markdown. Keep it high-impact and readable.`
              }
            ]
          }
        ]
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Backend Executive Insights Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate executive insights" });
    }
  });

  // API routes
  app.post("/api/notify", async (req, res) => {
    const { email, subject, message } = req.body;
    
    const resendInstance = getResend();
    if (!resendInstance) {
      console.warn("RESEND_API_KEY is not set. Email notification skipped.");
      return res.status(200).json({ success: true, warning: "API key missing" });
    }

    try {
      await resendInstance.emails.send({
        from: 'Agility Travels <info@resend.dev>', // Replace with verified domain if available
        to: email,
        subject: subject,
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
            <h2 style="color: #f97316;">Agility Travels Update</h2>
            <p>${message}</p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8;">This is an automated notification from Agility Travels Management Platform.</p>
          </div>
        `
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to send email:", error);
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  app.post("/api/booking-confirmation", async (req, res) => {
    const { email, booking } = req.body;

    const resendInstance = getResend();
    if (!resendInstance) {
      console.warn("RESEND_API_KEY is not set. Booking confirmation email skipped.");
      return res.status(200).json({ success: true, warning: "API key missing" });
    }

    try {
      const { packageName, totalAmount, passengers, preferredStartDate, preferredEndDate, paymentMethod, contactName, packageType } = booking;

      const dateSection = (preferredStartDate && preferredEndDate) 
        ? `<div style="background-color: #fff7ed; border-left: 4px solid #f97316; padding: 12px; margin: 15px 0; border-radius: 4px;">
            <strong style="color: #ea580c; font-size: 14px;">Preferred Travel Dates:</strong><br/>
            <span style="font-size: 15px; font-weight: bold; color: #1e293b;">${preferredStartDate} to ${preferredEndDate}</span>
           </div>`
        : '';

      const passengersHtml = passengers.map((p: any, idx: number) => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 8px; font-size: 14px; color: #334155;">${idx + 1}</td>
          <td style="padding: 8px; font-size: 14px; color: #334155; font-weight: bold;">${p.name}</td>
          <td style="padding: 8px; font-size: 14px; color: #334155; font-family: monospace;">${p.passportNumber || 'N/A'}</td>
          <td style="padding: 8px; font-size: 14px; color: #334155;">${p.nationality || 'N/A'}</td>
        </tr>
      `).join('');

      let spiritualMsg = '';
      if (packageType === 'umrah' || packageType === 'haj') {
        spiritualMsg = `
          <div style="text-align: center; margin-bottom: 25px; padding: 15px; background: #fafaf9; border-radius: 12px; border: 1px dashed #e7e5e4;">
            <p style="font-style: italic; color: #78716c; font-size: 15px; margin: 0;">
              "May Allah accept your intention, make your journey easy, and bless your spiritual pilgrimage."
            </p>
          </div>
        `;
      }

      const htmlContent = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px; color: #1e293b;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #f97316; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Agility Travels</h1>
            <p style="color: #64748b; font-size: 14px; margin-top: 5px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: bold;">Booking Confirmation</p>
          </div>

          ${spiritualMsg}

          <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">Hello ${contactName || 'Valued Customer'},</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            Thank you for booking with Agility Travels. We are delighted to assist you in planning your travel experience. Below are your booking details:
          </p>

          <table style="width: 100%; border-collapse: collapse; margin-top: 20px; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px; width: 35%;">Package Selected:</td>
              <td style="padding: 8px 0; color: #0f172a; font-size: 15px; font-weight: bold;">${packageName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Total Amount:</td>
              <td style="padding: 8px 0; color: #ea580c; font-size: 16px; font-weight: bold;">${totalAmount.toLocaleString()} PKR</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Payment Method:</td>
              <td style="padding: 8px 0; color: #0f172a; font-size: 14px; text-transform: uppercase; font-weight: 500;">${paymentMethod}</td>
            </tr>
          </table>

          ${dateSection}

          <h3 style="font-size: 15px; color: #0f172a; margin-top: 25px; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">Passenger Manifest</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; text-align: left;">
            <thead>
              <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                <th style="padding: 8px; font-size: 12px; color: #475569; font-weight: bold;">#</th>
                <th style="padding: 8px; font-size: 12px; color: #475569; font-weight: bold;">Name</th>
                <th style="padding: 8px; font-size: 12px; color: #475569; font-weight: bold;">Passport</th>
                <th style="padding: 8px; font-size: 12px; color: #475569; font-weight: bold;">Nationality</th>
              </tr>
            </thead>
            <tbody>
              ${passengersHtml}
            </tbody>
          </table>

          <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; text-align: center; border: 1px solid #f1f5f9; margin-top: 25px;">
            <p style="font-size: 14px; color: #475569; margin: 0 0 10px 0;">Our agent will contact you shortly to complete the onboarding process.</p>
            <p style="font-size: 14px; font-weight: bold; color: #0f172a; margin: 0;">Have questions? Contact us at support@agilitytravels.com</p>
          </div>

          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0 20px 0;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8; line-height: 1.5; margin: 0;">
            This is an automated confirmation email. Please do not reply directly to this email.<br/>
            &copy; ${new Date().getFullYear()} Agility Travels. All rights reserved.
          </p>
        </div>
      `;

      await resendInstance.emails.send({
        from: 'Agility Travels <info@resend.dev>', // Replace with verified domain if available
        to: email,
        subject: `Booking Confirmed: ${packageName} - Agility Travels`,
        html: htmlContent
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to send booking confirmation email:", error);
      res.status(500).json({ error: "Failed to send booking confirmation email" });
    }
  });

  interface ServerRouteSEO {
    title: string;
    description: string;
    keywords: string;
    noindex?: boolean;
    ogType?: string;
    products?: Array<{
      id: string;
      name: string;
      description: string;
      price: number;
      url: string;
      duration?: string;
    }>;
  }

  const ROUTE_SEO_MAP: Record<string, ServerRouteSEO> = {
    '/': {
      title: 'Agility Travels | Umrah, Visa & Global Tour Experts',
      description: 'Book Umrah packages, Saudi & Dubai visit visas, Study in Finland admissions, and Northern Pakistan tours with Agility Travels. Call 0315 425 6263 today.',
      keywords: 'Umrah packages Lahore, Saudi Arab visa, Dubai visit visa, UAE visa, Study in Finland, Haj 2026, Northern Pakistan tours, Agility Travels',
      products: [
        {
          id: '7-day-budget-umrah',
          name: '7-Day Budget Umrah Package',
          description: '7-day all-inclusive Umrah package from Lahore with visa, return flights, hotel, and Saudi AC transport.',
          price: 195000,
          url: '/packages/umrah',
          duration: '7 Days'
        },
        {
          id: '1-year-umrah-golden-visa',
          name: '1-Year Multiple-Entry Umrah Golden Visa',
          description: '365-day multiple-entry Saudi Tourist & Umrah e-visa with 90-day max stay rules.',
          price: 45000,
          url: '/umrah-golden-visa',
          duration: '365 Days'
        },
        {
          id: 'dubai-visit-visa-30',
          name: 'Dubai Visit Visa (UAE) 30 Days',
          description: 'Express 24-48 hour UAE Dubai Tourist Visa processed from Lahore.',
          price: 29500,
          url: '/packages/visa',
          duration: '30 Days'
        }
      ]
    },
    '/packages/all': {
      title: 'All Travel Packages & Visa Services | Agility Travels',
      description: 'Browse all Umrah packages, Haj 2026 deals, Saudi & Dubai visit visas, Corporate Expo tours, and Study Abroad programs. Book online or call 0315 425 6263.',
      keywords: 'travel packages Pakistan, all tours Lahore, visa services, Umrah packages, Agility Travels catalog'
    },
    '/packages/umrah': {
      title: 'Umrah Packages & Visa 2026 Lahore | Agility Travels',
      description: 'Book 5-star Umrah packages from Lahore with Haram courtyard hotels, private transfers, and fast Umrah visa processing. Call 0315 425 6263 to reserve.',
      keywords: 'Umrah Visa, Saudi Arab Visa, Umrah 2026, luxury Umrah packages Lahore, 5 star hotels Makkah Madinah',
      products: [
        {
          id: '7-day-budget-umrah',
          name: '7-Day Budget Umrah Package (Lahore)',
          description: '7-day Umrah package from Lahore including visa, return flights, hotel, and Saudi AC transport.',
          price: 195000,
          url: '/packages/umrah',
          duration: '7 Days'
        },
        {
          id: '15-day-luxury-umrah',
          name: '15-Day Luxury 5-Star Umrah Package (Lahore)',
          description: '15-day 5-star Clock Tower & Courtyard Umrah package with direct flights and private transport.',
          price: 465000,
          url: '/packages/umrah',
          duration: '15 Days'
        }
      ]
    },
    '/packages/haj': {
      title: 'Haj 2026 Packages & Pilgrim Guide | Agility Travels',
      description: 'Register early for VIP Haj 2026 packages with certified scholars, premium Mina tents, and direct flights from Pakistan. Call 0315 425 6263 today.',
      keywords: 'Haj 2026 registration, VIP Haj packages Pakistan, private Haj package, Haj guidance Lahore'
    },
    '/packages/domestic-group': {
      title: 'Northern Pakistan & Group Tours | Agility Travels',
      description: 'Explore Hunza, Skardu, Swat, and international group holidays with experienced guides and verified hotels. Book your trip at 0315 425 6263.',
      keywords: 'Northern Pakistan tours, Hunza tour packages, Skardu group tours, family holiday packages Lahore'
    },
    '/packages/visa': {
      title: 'Dubai, Saudi & UAE Visa Services | Agility Travels',
      description: 'Apply for Dubai Visit Visa (30/60 days), Saudi Tourist & Business E-Visa, and Schengen guidance fast from Lahore. Call 0315 425 6263 now.',
      keywords: 'Dubai visa Lahore, Saudi Arab Visa, UAE visit visa, Malaysia visa, fast visa processing Pakistan',
      products: [
        {
          id: 'dubai-30-day-visa',
          name: 'Dubai Tourist Visa 30 Days (UAE)',
          description: '24-48 hour Dubai Visit Visa from Lahore with transparent PKR pricing.',
          price: 29500,
          url: '/packages/visa',
          duration: '30 Days'
        },
        {
          id: 'dubai-60-day-visa',
          name: 'Dubai Tourist Visa 60 Days (UAE)',
          description: 'Extended 60-day UAE visit and family tourist visa processed from Lahore.',
          price: 44000,
          url: '/packages/visa',
          duration: '60 Days'
        },
        {
          id: '1-year-saudi-evisa',
          name: '1-Year Multiple-Entry Saudi Tourist & Umrah Visa',
          description: '365-day multiple entry Saudi e-visa with 90-day max stay rules.',
          price: 45000,
          url: '/umrah-golden-visa',
          duration: '365 Days'
        }
      ]
    },
    '/packages/expo': {
      title: 'Global EXPO & Corporate Business Travel | Agility Travels',
      description: 'Book exhibitor stalls, trade show badges, business flights, and executive stays for GITEX and global expos. Contact Agility Travels at 0315 425 6263.',
      keywords: 'Corporate travel agency Lahore, GITEX travel package, international business tours, trade expo delegations'
    },
    '/packages/study-abroad': {
      title: 'Study in Finland & Student Visas | Agility Travels',
      description: 'Get expert admission placement and student visa support for Finland, UK, Germany, and Europe. Book a pathway consultation at 0315 425 6263.',
      keywords: 'Study in Finland, study abroad consultant Lahore, Finland student visa, European university admissions'
    },
    '/visa-application': {
      title: 'Apply Online for Umrah & UAE Visit Visa | Agility Travels',
      description: 'Submit your Umrah Visa or Dubai / UAE Visit Visa online with required documents (Passport scan, 1 white-background picture, CNIC) or add a visa query instantly.',
      keywords: 'Umrah Visa online apply, UAE Visit Visa online, Dubai visa documents, white background passport photo, Agility Travels'
    },
    '/visa-status': {
      title: 'Live Visa Status Tracker | Agility Travels',
      description: 'Check real-time embassy and e-visa application milestones with Agility Travels.',
      keywords: 'visa status tracker, Saudi visa tracking, Dubai visa status'
    },
    '/umrah-golden-visa': {
      title: '1-Year Multiple Entry Umrah Visa Pakistan | Agility Travels',
      description: 'Check 365 day Umrah visa cost Lahore, 90 day stay rules, and Nusuk requirements for the 1-year multiple-entry Saudi Golden Visa. Call 0315 425 6263.',
      keywords: '1 year multiple entry Umrah visa Pakistan, 365 day Umrah visa cost Lahore, Umrah visa 90 day stay rules, Nusuk app requirements',
      products: [
        {
          id: 'umrah-golden-visa-365',
          name: '1-Year Multiple-Entry Umrah Golden Visa (365 Days)',
          description: '365-day Saudi multiple-entry tourist & Umrah e-visa from Lahore allowing up to 90 days stay per year.',
          price: 45000,
          url: '/umrah-golden-visa',
          duration: '365 Days'
        }
      ]
    },
    '/umrah-without-ticket': {
      title: 'Umrah Package Without Ticket & Visa Only 2026 | Agility',
      description: 'Book Umrah package from Lahore without ticket or check Umrah visa only price 2026 (PKR 56,000) with Makkah/Madinah BRN hotels and transport.',
      keywords: 'Umrah package from Lahore without ticket, Umrah visa only price 2026, land only Umrah Lahore, Umrah visa BRN',
      products: [
        {
          id: 'umrah-visa-only-2026',
          name: 'Umrah Visa Only Price 2026 (Without Ticket)',
          description: 'Official 2026 Saudi Umrah e-visa filing from Lahore with mandatory Saudi health insurance.',
          price: 56000,
          url: '/umrah-without-ticket',
          duration: '90 Days'
        },
        {
          id: 'umrah-land-only-14d',
          name: '14-Day Economy Land-Only Umrah Package (Without Ticket)',
          description: 'Visa, Makkah & Madinah hotels, and AC intercity transport without airfare.',
          price: 118000,
          url: '/umrah-without-ticket',
          duration: '14 Days'
        }
      ]
    },
    '/umrah-suspension-2026': {
      title: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026 | Agility',
      description: 'Latest 2026 Hajj season Dhu al-Hijjah Umrah visa cutoff dates, Nusuk rules, and post-Hajj Umrah pre-booking packages from Lahore.',
      keywords: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026, Umrah last date 2026 Pakistan, post Hajj Umrah booking'
    },
    '/nusuk-umrah-2026': {
      title: 'Nusuk App Requirements for Umrah 2026 | Agility Travels',
      description: 'Step-by-step guide to Nusuk app requirements for Umrah 2026, Rawdah permit registration, QR checkpoints, and Saudi e-visa linking from Lahore.',
      keywords: 'Nusuk app requirements for Umrah 2026, Rawdah permit booking Pakistan, Nusuk Umrah 2026 guide'
    },
    '/rituals': {
      title: 'Step-by-Step Umrah & Haj Ritual Guide | Agility Travels',
      description: 'Follow our interactive Umrah and Haj ritual checklist with Ihram, Tawaf, Sa’i, and essential Duas. Prepare with confidence before departure.',
      keywords: 'Umrah ritual guide, step by step Umrah, Haj guide, Tawaf and Sai checklist, Ihram rules'
    },
    '/faq': {
      title: 'Travel FAQs & Visa Requirements | Agility Travels',
      description: 'Find clear answers on Umrah passport validity, Saudi & Dubai visa documents, vaccinations, and payment policies. Call 0315 425 6263 for help.',
      keywords: 'Umrah requirements, Saudi Arab Visa documents, Dubai visa processing time, Agility Travels FAQ'
    },
    '/contact': {
      title: 'Contact Agility Travels Johar Town Lahore | 24/7 Desk',
      description: 'Visit Agility Travels at 2nd Floor 315 Block N, Johar Town, Lahore or call 0315 425 6263 on WhatsApp for instant Umrah, visa, and tour quotes.',
      keywords: 'Agility Travels contact number, travel agency Johar Town Lahore, WhatsApp travel help, Lahore office map'
    },
    '/assistant': {
      title: '24/7 Travel & Visa Concierge Desk | Agility Travels',
      description: 'Get instant answers on Umrah packages, visa document checklists, and custom itineraries with the Agility Travels smart concierge.',
      keywords: 'travel assistant, visa document help, Umrah inquiry desk, Agility Travels support'
    },
    '/blog': {
      title: 'Travel Guides, Tips & Insights | Agility Travels',
      description: 'Read practical Umrah preparation checklists, Study in Finland guides, Dubai visa tips, and travel insights curated by Agility Travels Lahore.',
      keywords: 'travel guides Pakistan, Umrah preparation tips, Dubai travel blog, study abroad guides'
    },
    '/news': {
      title: 'Travel Alerts & Visa Policy Updates | Agility Travels',
      description: 'Stay informed on Saudi Umrah regulations, UAE visa updates, flight schedules, and embassy announcements curated daily by Agility Travels.',
      keywords: 'Saudi visa news, UAE visa updates, Umrah policy alerts, travel advisories Pakistan'
    },
    '/about': {
      title: 'About Agility Travels Lahore | Trusted Since 2018',
      description: 'Learn how Agility Travels serves 10,000+ travelers from Johar Town, Lahore across Umrah, Haj, global visas, corporate expos, and study abroad.',
      keywords: 'About Agility Travels, Lahore travel agency since 2018, licensed travel consultant Pakistan'
    },
    '/terms': {
      title: 'Terms of Service & Booking Policy | Agility Travels',
      description: 'Review Agility Travels booking terms, refund timelines, passport requirements, and travel service policies for packages and visas.',
      keywords: 'Agility Travels terms of service, booking cancellation policy, Umrah refund policy'
    },
    '/privacy': {
      title: 'Privacy Policy & Data Protection | Agility Travels',
      description: 'Learn how Agility Travels protects your passport copies, personal travel records, and booking details with strict confidentiality.',
      keywords: 'Agility Travels privacy policy, travel document security, passport data protection'
    },
    '/login': {
      title: 'Traveler Portal Sign-In | Agility Travels',
      description: 'Sign in securely to view bookings, track visa status, and manage travel documents with Agility Travels.',
      keywords: 'Agility Travels login, traveler portal',
      noindex: true
    },
    '/profile': {
      title: 'My Profile & Bookings | Agility Travels',
      description: 'Manage your active bookings, upload travel documents, and track visa requests in your Agility Travels portal.',
      keywords: 'my travels dashboard, user booking record',
      noindex: true
    },
    '/wallet': {
      title: 'Travel Document Wallet | Agility Travels',
      description: 'Access your securely stored passports, visas, and travel vouchers.',
      keywords: 'document wallet, digital visa vault',
      noindex: true
    },
    '/trip': {
      title: 'My Trip Itinerary | Agility Travels',
      description: 'View and export your confirmed daily flights, hotels, and travel schedule.',
      keywords: 'trip itinerary, travel schedule',
      noindex: true
    },
    '/admin': {
      title: 'Admin Operations Cockpit | Agility Travels',
      description: 'Internal agency operations and booking administration.',
      keywords: 'admin dashboard',
      noindex: true
    }
  };

  function escapeHtmlAttr(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function buildServerJsonLd(
    domain: string,
    canonicalUrl: string,
    seoData: ServerRouteSEO,
    dynamicPackage: any | null
  ) {
    const travelAgencyNode = {
      '@type': ['TravelAgency', 'LocalBusiness'],
      '@id': `${domain}/#organization`,
      name: 'Agility Travels',
      alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
      image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200',
      url: domain,
      email: 'contact@agilitytravels.com',
      telephone: '+923154256263',
      priceRange: 'PKR 29,500 - PKR 1,500,000',
      hasMap: 'https://maps.app.goo.gl/24hdbwgyJhLuvWg97',
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 31.4697,
        longitude: 74.2728
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '18:00'
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '2nd Floor 315 Block N, Johar Town',
        addressLocality: 'Lahore',
        addressRegion: 'Punjab',
        postalCode: '54782',
        addressCountry: 'PK'
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+923154256263',
          contactType: 'customer service',
          contactOption: 'WhatsAppAvailable',
          areaServed: 'PK',
          availableLanguage: ['English', 'Urdu', 'Arabic']
        },
        {
          '@type': 'ContactPoint',
          telephone: '+924232334872',
          contactType: 'landline office'
        }
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: '2026 Umrah Packages & UAE/Saudi Visa Services',
        itemListElement: [
          {
            '@type': 'Offer',
            name: '7-Day Budget Umrah Package',
            price: 195000,
            priceCurrency: 'PKR',
            url: `${domain}/packages/umrah`
          },
          {
            '@type': 'Offer',
            name: '15-Day Luxury 5-Star Umrah Package',
            price: 465000,
            priceCurrency: 'PKR',
            url: `${domain}/packages/umrah`
          },
          {
            '@type': 'Offer',
            name: '1-Year Multiple-Entry Umrah Golden Visa',
            price: 45000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-golden-visa`
          },
          {
            '@type': 'Offer',
            name: 'Umrah Visa Only Price 2026 (Without Ticket)',
            price: 56000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-without-ticket`
          },
          {
            '@type': 'Offer',
            name: 'Dubai Visit Visa (UAE) 30 Days',
            price: 29500,
            priceCurrency: 'PKR',
            url: `${domain}/packages/visa`
          }
        ]
      },
      description: seoData.description,
      sameAs: [
        'https://www.facebook.com/agilitytravels29',
        'https://www.instagram.com/agilitytravels29',
        'https://www.tiktok.com/@agilitytravels'
      ]
    };

    const graph: any[] = [travelAgencyNode];

    if (dynamicPackage) {
      graph.push({
        '@type': ['Product', 'TouristTrip'],
        '@id': `${canonicalUrl}#package`,
        name: dynamicPackage.title || dynamicPackage.packageName,
        description: dynamicPackage.description || seoData.description,
        category: dynamicPackage.category || 'Travel Package',
        sku: dynamicPackage.id,
        image:
          Array.isArray(dynamicPackage.images) && dynamicPackage.images.length > 0
            ? dynamicPackage.images
            : ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200'],
        brand: {
          '@type': ['TravelAgency', 'LocalBusiness'],
          name: 'Agility Travels',
          alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
          url: domain
        },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          price: dynamicPackage.price || 0,
          priceCurrency: dynamicPackage.currency || 'PKR',
          priceValidUntil: '2027-12-31',
          availability:
            typeof dynamicPackage.inventoryCount === 'number' && dynamicPackage.inventoryCount <= 0
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          seller: {
            '@type': 'TravelAgency',
            name: 'Agility Travels',
            url: domain
          }
        }
      });
    } else if (seoData.products && seoData.products.length > 0) {
      for (const item of seoData.products) {
        graph.push({
          '@type': 'Product',
          '@id': `${domain}${item.url}#${item.id}`,
          name: item.name,
          description: item.description,
          category: 'Travel & Visa Services',
          image: `${domain}/icon-512.jpg`,
          brand: {
            '@type': ['TravelAgency', 'LocalBusiness'],
            name: 'Agility Travels',
            alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
            url: domain
          },
          offers: {
            '@type': 'Offer',
            url: `${domain}${item.url}`,
            price: item.price,
            priceCurrency: 'PKR',
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            seller: {
              '@type': ['TravelAgency', 'LocalBusiness'],
              name: 'Agility Travels - Umrah & Dubai Visas Johar Town',
              telephone: '+923154256263'
            }
          }
        });
      }
    }

    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${domain}/`
        },
        ...(canonicalUrl !== `${domain}/`
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: seoData.title.split('|')[0].trim(),
                item: canonicalUrl
              }
            ]
          : [])
      ]
    });

    return JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
  }

  app.get("/sitemap.xml", async (req, res) => {
    res.header("Content-Type", "application/xml");

    const staticEntries = [
      { path: "/", changefreq: "daily", priority: "1.0" },
      { path: "/packages/all", changefreq: "daily", priority: "0.9" },
      { path: "/packages/umrah", changefreq: "daily", priority: "0.9" },
      { path: "/packages/haj", changefreq: "weekly", priority: "0.8" },
      { path: "/packages/visa", changefreq: "daily", priority: "0.9" },
      { path: "/visa-application", changefreq: "daily", priority: "0.9" },
      { path: "/umrah-golden-visa", changefreq: "weekly", priority: "0.9" },
      { path: "/umrah-without-ticket", changefreq: "weekly", priority: "0.9" },
      { path: "/umrah-suspension-2026", changefreq: "weekly", priority: "0.8" },
      { path: "/nusuk-umrah-2026", changefreq: "weekly", priority: "0.9" },
      { path: "/packages/study-abroad", changefreq: "weekly", priority: "0.8" },
      { path: "/packages/expo", changefreq: "weekly", priority: "0.8" },
      { path: "/packages/domestic-group", changefreq: "weekly", priority: "0.8" },
      { path: "/rituals", changefreq: "monthly", priority: "0.7" },
      { path: "/about", changefreq: "monthly", priority: "0.7" },
      { path: "/contact", changefreq: "monthly", priority: "0.8" },
      { path: "/faq", changefreq: "weekly", priority: "0.7" },
      { path: "/news", changefreq: "daily", priority: "0.7" },
      { path: "/blog", changefreq: "daily", priority: "0.7" },
      { path: "/terms", changefreq: "yearly", priority: "0.3" },
      { path: "/privacy", changefreq: "yearly", priority: "0.3" }
    ];

    const domain = "https://agilitytravels.com";
    const today = new Date().toISOString().split('T')[0];

    const dynamicEntries: Array<{ path: string; changefreq: string; priority: string }> = [];
    try {
      const db = getFirestoreDb();
      if (db) {
        const querySnapshot = await getDocs(collection(db, "packages"));
        querySnapshot.forEach((d) => {
          dynamicEntries.push({ path: `/package/${d.id}`, changefreq: "weekly", priority: "0.8" });
        });
        const blogSnapshot = await getDocs(collection(db, "blogs"));
        blogSnapshot.forEach((d) => {
          dynamicEntries.push({ path: `/blog/${d.id}`, changefreq: "weekly", priority: "0.6" });
        });
      }
    } catch (err) {
      console.error("Failed to fetch dynamic items for sitemap.xml:", err);
    }

    const allEntries = [...staticEntries, ...dynamicEntries];
    const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allEntries.map(entry => `  <url>
    <loc>${domain}${entry.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

    res.send(sitemapContent);
  });

  app.get("/robots.txt", (req, res) => {
    res.header("Content-Type", "text/plain");
    res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /profile
Disallow: /wallet
Disallow: /trip
Disallow: /login
Disallow: /api/

Sitemap: https://agilitytravels.com/sitemap.xml
`);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Serve static assets with index: false so "/" also passes through dynamic SSR meta & schema injection
    app.use(express.static(distPath, {
      index: false,
      maxAge: '1y',
      etag: true,
      immutable: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.endsWith('.json') || filePath.endsWith('.xml') || filePath.endsWith('.txt')) {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      }
    }));

    // Server-side meta tag, canonical, JSON-LD, and hard-404 handler
    app.get('*', async (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      const domain = 'https://agilitytravels.com';
      const normalizedPath = req.path !== '/' ? req.path.replace(/\/+$/, '') : '/';
      const canonicalUrl = `${domain}${normalizedPath === '/' ? '/' : normalizedPath}`;

      try {
        let html = fs.readFileSync(indexPath, 'utf-8');
        let statusCode = 200;
        let seoData: ServerRouteSEO | undefined = ROUTE_SEO_MAP[normalizedPath];
        let dynamicPackage: any | null = null;

        if (!seoData && (normalizedPath.startsWith('/package/') || normalizedPath.startsWith('/blog/'))) {
          const parts = normalizedPath.split('/').filter(Boolean);
          const id = parts[1];
          const isPackage = parts[0] === 'package';
          const coll = isPackage ? 'packages' : 'blogs';

          if (parts.length !== 2 || !id) {
            statusCode = 404;
          } else {
            seoData = {
              title: isPackage
                ? 'Custom Tour & Visa Package Details | Agility Travels'
                : 'Travel Guide & Article | Agility Travels',
              description: isPackage
                ? 'View full itinerary, hotel inclusions, pricing, and instant booking options with Agility Travels Lahore. Call 0315 425 6263 to reserve.'
                : 'Read expert travel guides, visa requirements, and pilgrimage advice from Agility Travels Lahore.',
              keywords: isPackage
                ? 'Dubai Visit visa, Umrah Visa, Study in Finland, tour package details, Agility Travels'
                : 'travel guide, Umrah tips, visa article, Agility Travels',
              ogType: isPackage ? 'product' : 'article'
            };

            const db = getFirestoreDb();
            if (db) {
              try {
                const snap = await getDoc(doc(db, coll, id));
                if (snap.exists()) {
                  const foundData: any = { id: snap.id, ...snap.data() };
                  if (isPackage) {
                    dynamicPackage = foundData;
                  }
                  seoData.title = foundData.seoTitle || `${foundData.title || foundData.packageName} | Agility Travels`;
                  seoData.description = foundData.seoDescription || foundData.description || foundData.excerpt || seoData.description;
                } else {
                  statusCode = 404;
                }
              } catch (dbErr) {
                console.warn(`Firestore SSR lookup failed for ${coll}/${id}:`, dbErr);
              }
            }
          }
        } else if (!seoData && normalizedPath.startsWith('/placeholder/')) {
          seoData = ROUTE_SEO_MAP['/about'];
        } else if (!seoData) {
          statusCode = 404;
        }

        if (statusCode === 404 || !seoData) {
          statusCode = 404;
          seoData = {
            title: 'Page Not Found (404) | Agility Travels',
            description: 'The requested page could not be found. Browse Umrah packages, Saudi & Dubai visit visas, or contact Agility Travels Lahore at 0315 425 6263.',
            keywords: 'Agility Travels',
            noindex: true
          };
        }

        const safeTitle = escapeHtmlAttr(seoData.title);
        const safeDesc = escapeHtmlAttr(seoData.description);
        const safeKeywords = escapeHtmlAttr(seoData.keywords);
        const safeCanonical = escapeHtmlAttr(canonicalUrl);
        const robotsContent = seoData.noindex ? 'noindex, nofollow' : 'index, follow';
        const ogType = seoData.ogType || 'website';
        const jsonLdString = buildServerJsonLd(domain, canonicalUrl, seoData, dynamicPackage);

        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
        html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`);
        html = html.replace(/<meta name="keywords" content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`);
        html = html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robotsContent}" />`);

        html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${ogType}" />`);
        html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`);
        html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`);
        html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`);

        html = html.replace(/<meta name="twitter:url" content="[^"]*"\s*\/?>/i, `<meta name="twitter:url" content="${safeCanonical}" />`);
        html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`);
        html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`);

        html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${safeCanonical}" />`);
        html = html.replace(
          /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
          `<script id="ssr-structured-data" type="application/ld+json">${jsonLdString}</script>`
        );

        res.status(statusCode).setHeader('Cache-Control', 'no-cache, no-store, must-revalidate').send(html);
      } catch (err) {
        console.error("SSR HTML Injection error:", err);
        res.sendFile(indexPath);
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
