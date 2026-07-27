import express from "express";
import compression from "compression";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Resend } from 'resend';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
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

  const ROUTE_SEO_MAP: Record<string, { title: string; description: string; keywords: string }> = {
    '/': {
      title: 'Agility Travels | Premium Umrah, Saudi Arab & Dubai Visa Packages',
      description: 'Book customized Umrah packages, Saudi Arab Visa, Dubai Visit visa, and Study in Finland with Agility Travels. Call 03154256263 for premium travel guidance today!',
      keywords: 'Umrah Visa, Saudi Arab Visa, Dubai Visit visa, UAE visa, study in Finland, study abroad, Agility Travels, premium pilgrimage'
    },
    '/packages/umrah': {
      title: 'Umrah Visa & Premium Packages 2026 Lahore | Agility Travels',
      description: 'Book luxury Umrah packages with 5-star hotels. Get your Umrah Visa or Saudi Arab Visa processed quickly from Lahore. Call Agility Travels at 03154256263.',
      keywords: 'Umrah Visa, Saudi Arab Visa, Umrah 2026, premium Umrah packages, luxury Umrah, 5 star hotels Makkah Madinah, Umrah visa Pakistan'
    },
    '/packages/haj': {
      title: 'Haj 2026 Packages & Expert Pilgrim Guide | Agility Travels',
      description: 'Register for VIP Haj 2026 with certified guidance. Call Agility Travels at 03154256263 for premium Mina tents and flight bookings. Secure your spot now.',
      keywords: 'Haj 2026 registration, VIP Haj packages, Haj guides, government scheme Haj, private Haj package'
    },
    '/packages/domestic-group': {
      title: 'Domestic & International Tours Lahore | Agility Travels',
      description: 'Explore Dubai, Malaysia, and Northern Pakistan with custom group adventures. Call Agility Travels at 03154256263 to plan your dream holiday today!',
      keywords: 'Dubai Visit visa, international tours, family holiday packages, Northern Pakistan tours, corporate adventure travel'
    },
    '/packages/visa': {
      title: 'Dubai, Saudi Arab & UAE Visa Services Lahore | Agility Travels',
      description: 'Get your Dubai Visit visa, Saudi Arab Visa, or UAE visa fast from Lahore. Trusted processing and expert guidance. Call Agility Travels at 03154256263.',
      keywords: 'Dubai visa Lahore, Saudi Arab Visa, UAE visa, Dubai Visit visa, Malaysia visa, Umrah Visa, fast visa processing Pakistan'
    },
    '/packages/expo': {
      title: 'Global EXPO & Business Travel Packages | Agility Travels',
      description: 'Seamless business travel for global corporate expos and trade shows. Call Agility Travels at 03154256263 for hotel, flight, and trade pass bookings.',
      keywords: 'Corporate travel agency, international business tours, trade expo packages, Canton fair booking'
    },
    '/packages/study-abroad': {
      title: 'Study in Finland & International Student Visas | Agility Travels',
      description: 'Expert admission and student visa guidance for Study in Finland, UK, USA, and Canada. Call Agility Travels at 03154256263 to unlock your educational future.',
      keywords: 'Study in Finland, study abroad, student visa, study in Canada, university admissions counselor, Finland student visa'
    },
    '/faq': {
      title: 'FAQs & Travel Requirements Guide | Agility Travels',
      description: 'Find answers on Umrah requirements, Saudi Arab Visa, and Dubai visa documents. Call Agility Travels at 03154256263 for 24/7 travel support.',
      keywords: 'Umrah requirements, Saudi Arab Visa documents, Dubai visa validity, travel insurance, flight cancellation'
    },
    '/contact': {
      title: 'Contact Agility Travels Lahore | 24/7 Support Desk',
      description: 'Have a travel question? Contact Agility Travels Lahore at 03154256263 or visit us. Let our experts plan your Umrah, Visa, or Study Abroad trip today!',
      keywords: 'Agility Travels contact number, travel agent Lahore, WhatsApp travel help, booking address Lahore'
    },
    '/blog': {
      title: 'Travel News, Insights & Guides | Agility Travels Blog',
      description: 'Stay updated with the latest travel insights, visa processing tips, and corporate news from Agility Travels.',
      keywords: 'travel blog, Umrah guide, Dubai visa tips, study abroad news, Agility Travels insights'
    },
    '/packages/all': {
      title: 'All Travel Packages & Visa Services | Agility Travels',
      description: 'Explore our complete catalog of Umrah packages, international holiday tours, study abroad programs, and fast-track visa services.',
      keywords: 'travel packages, all tours, visa services, Agility Travels catalog'
    }
  };

  app.get("/sitemap.xml", async (req, res) => {
    res.header("Content-Type", "application/xml");
    
    // Fallback static URL list in case Firebase connection fails
    const staticUrls = [
      "",
      "/faq",
      "/contact",
      "/about",
      "/login",
      "/blog",
      "/packages/umrah",
      "/packages/haj",
      "/packages/expo",
      "/packages/visa",
      "/packages/study-abroad",
      "/packages/domestic-group",
    ];
    
    const domain = "https://agilitytravels.com";
    
    let dynamicUrls: string[] = [];
    try {
      const db = getFirestoreDb();
      if (db) {
        const querySnapshot = await getDocs(collection(db, "packages"));
        querySnapshot.forEach((doc) => {
          dynamicUrls.push(`/package/${doc.id}`);
        });
        const blogSnapshot = await getDocs(collection(db, "blogs"));
        blogSnapshot.forEach((doc) => {
          dynamicUrls.push(`/blog/${doc.id}`);
        });
      }
    } catch (err) {
      console.error("Failed to fetch dynamic items for sitemap.xml:", err);
    }
    
    const allUrls = [...staticUrls, ...dynamicUrls];
    const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(urlPath => `  <url>
    <loc>${domain}${urlPath}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${urlPath === "" ? "daily" : "weekly"}</changefreq>
    <priority>${urlPath === "" ? "1.0" : urlPath.startsWith("/package/") ? "0.8" : "0.5"}</priority>
  </url>`).join("\n")}
</urlset>`;

    res.send(sitemapContent);
  });

  app.get("/robots.txt", (req, res) => {
    res.header("Content-Type", "text/plain");
    res.send(`User-agent: *
Allow: /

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
    // Serve static files with aggressive caching (1 year for assets since Vite hashes them)
    app.use(express.static(distPath, {
      maxAge: '1y',
      etag: true,
      immutable: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          // Keep HTML fresh so users get the latest app version
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.endsWith('.json') || filePath.endsWith('.xml') || filePath.endsWith('.txt')) {
          // Dynamic configurations and sitemaps can be cached briefly (1 hour)
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      }
    }));
    
    // Server-side meta tag injection handler for SSR / Googlebot / crawlers
    app.get('*', async (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      try {
        let html = fs.readFileSync(indexPath, 'utf-8');
        const seoData = ROUTE_SEO_MAP[req.path] || {
          title: 'Agility Travels | Premium Umrah, Saudi Arab & Dubai Visa Packages',
          description: 'Book customized Umrah packages, Saudi Arab Visa, Dubai Visit visa, and Study in Finland with Agility Travels. Call 03154256263 for premium travel guidance today!',
          keywords: 'Umrah Visa, Saudi Arab Visa, Dubai Visit visa, UAE visa, study in Finland, study abroad, Agility Travels'
        };

        // If it's a dynamic package or blog post route, try fetching from Firestore for perfect SSR title/description
        if (req.path.startsWith('/package/') || req.path.startsWith('/blog/')) {
          const parts = req.path.split('/');
          const id = parts[2];
          const coll = parts[1] === 'package' ? 'packages' : 'blogs';
          const db = getFirestoreDb();
          if (db && id) {
            const docSnap = await getDocs(collection(db, coll));
            // find matching doc
            let foundData: any = null;
            docSnap.forEach(d => {
              if (d.id === id) foundData = d.data();
            });
            if (foundData) {
              seoData.title = foundData.seoTitle || `${foundData.title || foundData.packageName} | Agility Travels`;
              seoData.description = foundData.seoDescription || foundData.description || foundData.excerpt || seoData.description;
            }
          }
        }

        // Replace meta tags in HTML
        html = html.replace(/<title>.*?<\/title>/, `<title>${seoData.title}</title>`);
        html = html.replace(/<meta name="description" content=".*?"\s*\/?>/, `<meta name="description" content="${seoData.description}" />`);
        html = html.replace(/<meta name="keywords" content=".*?"\s*\/?>/, `<meta name="keywords" content="${seoData.keywords}" />`);
        html = html.replace(/<meta property="og:title" content=".*?"\s*\/?>/, `<meta property="og:title" content="${seoData.title}" />`);
        html = html.replace(/<meta property="og:description" content=".*?"\s*\/?>/, `<meta property="og:description" content="${seoData.description}" />`);
        html = html.replace(/<meta property="twitter:title" content=".*?"\s*\/?>/, `<meta property="twitter:title" content="${seoData.title}" />`);
        html = html.replace(/<meta property="twitter:description" content=".*?"\s*\/?>/, `<meta property="twitter:description" content="${seoData.description}" />`);

        res.send(html);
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
