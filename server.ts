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
import {
  STATIC_SITEMAP_ENTRIES,
  SITE_DOMAIN,
  SitemapEntry,
  buildSitemapXml,
} from "./src/lib/seoSitemapRoutes";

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

  // File Upload Endpoint (preserves /agility/... categorized folder structure safely)
  app.post("/api/upload", async (req, res) => {
    try {
      const { fileName, base64, folderPath } = req.body;
      if (!fileName || !base64) {
        return res.status(400).json({ error: "Missing file name or content" });
      }

      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
      let relativeFolder = "";
      if (typeof folderPath === "string" && folderPath.trim()) {
        const sanitizedSegments = folderPath
          .replace(/\\/g, "/")
          .split("/")
          .map((seg) => seg.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ""))
          .filter((seg) => seg && seg !== "." && seg !== "..");
        if (sanitizedSegments.length > 0) {
          if (sanitizedSegments[0] !== "agility") {
            sanitizedSegments.unshift("agility");
          }
          relativeFolder = sanitizedSegments.join("/");
        }
      }

      const targetDir = relativeFolder
        ? path.resolve(uploadsRoot, relativeFolder)
        : uploadsRoot;

      if (!targetDir.startsWith(uploadsRoot)) {
        return res.status(400).json({ error: "Invalid upload folder path" });
      }

      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      const baseSafe = path
        .basename(String(fileName))
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .replace(/-{2,}/g, "-");
      const safeName = relativeFolder ? baseSafe : `${Date.now()}_${baseSafe}`;
      const filePath = path.join(targetDir, safeName);

      if (!filePath.startsWith(uploadsRoot)) {
        return res.status(400).json({ error: "Invalid file path" });
      }

      const buffer = Buffer.from(base64, "base64");
      fs.writeFileSync(filePath, buffer);

      const fileUrl = relativeFolder
        ? `/uploads/${relativeFolder}/${safeName}`
        : `/uploads/${safeName}`;
      res.json({ success: true, url: fileUrl, storagePath: relativeFolder ? `${relativeFolder}/${safeName}` : safeName });
    } catch (err: any) {
      console.error("Upload error:", err);
      res.status(500).json({ error: "Failed to save file: " + err.message });
    }
  });

  // Robust Gemini content generation helper with exponential backoff & fallback model
  async function generateContentWithFallback(params: any): Promise<any> {
    const primaryModel = params.model || "gemini-4-hydrogen";
    const fallbackModel = "gemini-3.1-flash-lite";
    const sanitizeConfigForModel = (cfg: any, modelName: string) => {
      if (!cfg) return undefined;
      if (modelName.startsWith("gemini-4")) {
        const { temperature, topP, topK, candidateCount, thinkingBudget, ...rest } = cfg;
        return rest;
      }
      return cfg;
    };

    const isRetryableError = (err: any): boolean => {
      const status = err?.status || err?.code;
      const msg = String(err?.message || "").toLowerCase();
      return (
        status === 429 ||
        status === 503 ||
        msg.includes("503") ||
        msg.includes("unavailable") ||
        msg.includes("high demand") ||
        msg.includes("rate limit")
      );
    };

    const attemptGenerate = async (modelName: string, maxAttempts = 2): Promise<any> => {
      let lastErr: any;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          return await ai.models.generateContent({
            ...params,
            model: modelName,
            config: sanitizeConfigForModel(params.config, modelName),
          });
        } catch (err: any) {
          lastErr = err;
          if (attempt < maxAttempts && isRetryableError(err)) {
            const delayMs = 600 * attempt;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    };

    try {
      return await attemptGenerate(primaryModel, 2);
    } catch (err: any) {
      console.warn(`Primary model ${primaryModel} failed. Retrying with fallback ${fallbackModel}. Error:`, err?.message || err);
      try {
        return await attemptGenerate(fallbackModel, 2);
      } catch (fallbackErr: any) {
        console.error(`Fallback model ${fallbackModel} also failed:`, fallbackErr?.message || fallbackErr);
        throw fallbackErr || err;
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
          model: "gemini-4-hydrogen",
          history: history,
          config: { systemInstruction }
        });
        const response = await chat.sendMessage({ message: message });
        res.json({ success: true, text: response.text });
      } catch (err: any) {
        console.warn("Primary chat model failed. Retrying with fallback...", err?.message || err);
        const chatFallback = ai.chats.create({
          model: "gemini-3.1-flash-lite",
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
      const { topic, type = "Service", wordCount = 1000 } = req.body;
      
      if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
      }

      const safeWordCount = Math.max(300, Math.min(3500, Number(wordCount) || 1000));
      const systemInstruction = `You are an expert SEO Specialist and Travel Content Strategist for Agility Travels (Lahore, Islamabad, Karachi, Sargodha — Pakistan). Produce comprehensive, semantically rich travel SEO content targeting approximately ${safeWordCount} words in the markdown body.`;

      const prompt = `Generate optimized SEO content for a ${type} page focused on the primary keyword/topic: "${topic}".

REQUIREMENTS:
1. Topical Authority: Start the markdown body with a structured topical outline covering core Pakistan pilgrim/traveler questions, transparent PKR pricing guidance where relevant, and related LSI entities.
2. Target Length: Expand thoroughly on each sub-topic so the markdown content approaches ${safeWordCount} words with structured H2/H3 headings, bullet lists, and clear comparisons.
3. On-Page Metadata:
   - titleTag: 50-60 characters containing the primary keyword.
   - metaDescription: 130-150 characters with primary keyword and CTA.
   - h1Heading: Under 70 characters containing the primary keyword.
   - content: Clean markdown body using H2/H3/H4 headings, tables/lists, and natural internal anchor recommendations (e.g., /umrah-packages-prices, /dubai-via-umrah-visa, /visa-application).`;

      const response = await generateContentWithFallback({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titleTag: { type: Type.STRING, description: "SEO Title Tag (50-60 characters)" },
              metaDescription: { type: Type.STRING, description: "SEO Meta Description (130-150 characters)" },
              h1Heading: { type: Type.STRING, description: "Primary H1 Heading (under 70 characters)" },
              content: { type: Type.STRING, description: "Full structured markdown body content" },
            },
            required: ["titleTag", "metaDescription", "h1Heading", "content"],
          },
        }
      });

      const rawText = (response?.text || "").trim();
      if (!rawText) throw new Error("No response generated.");

      const cleanedJson = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const jsonResponse = JSON.parse(cleanedJson);
      res.json({ success: true, data: jsonResponse });
    } catch (err: any) {
      console.error("SEO Generator Error:", err);
      res.status(500).json({ error: "Failed to generate SEO content: " + (err?.message || "Unknown error") });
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
        model: "gemini-4-hydrogen",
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
        model: "gemini-4-hydrogen",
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
        model: "gemini-4-hydrogen",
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
        model: "gemini-4-hydrogen",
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
    faqs?: Array<{
      question: string;
      answer: string;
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
    '/umrah-packages-prices': {
      title: '2026 Umrah Packages & PKR Price List | Agility Travels',
      description: 'Compare 7-day budget (PKR 235k-265k), 5-star VIP (PKR 345k+), 21-day Direct Saudi Airlines (PKR 308k-392k), 15-day luxury (up to 610k+), and land-only Umrah prices from PKR 85,000.',
      keywords: 'Umrah package price 2026 Pakistan, 7 day budget Umrah price, 21 day Saudi Airlines Umrah package, 15 day luxury Umrah price, land and visa only Umrah package PKR',
      ogType: 'product',
      products: [
        {
          id: 'umrah-7-day-budget-group',
          name: '7-Day Budget / Group All-Inclusive Umrah Package',
          description: 'All-inclusive (flights, visa, hotels, transport): ~PKR 235,000 to PKR 265,000 per person (quad sharing or 3-star hotels).',
          price: 235000,
          url: '/umrah-packages-prices',
          duration: '7 Days'
        },
        {
          id: 'umrah-7-day-5-star-vip',
          name: '7-Day 5-Star / VIP All-Inclusive Umrah Package',
          description: 'All-inclusive (flights, visa, hotels, transport): ~PKR 345,000+ per person (closer to Haram or upgraded flights/transport).',
          price: 345000,
          url: '/umrah-packages-prices',
          duration: '7 Days'
        },
        {
          id: 'umrah-21-day-direct-saudia',
          name: '21-Day Umrah Package (Direct Saudi Airlines)',
          description: 'All-inclusive Direct Saudi Airlines: ~PKR 308,000 (sharing), PKR 318,000 (quad), PKR 342,000 (triple), or PKR 392,000 (double) per person.',
          price: 308000,
          url: '/umrah-packages-prices',
          duration: '21 Days'
        },
        {
          id: 'umrah-15-day-luxury-double',
          name: '15-Day Luxury / Double Room Umrah Package',
          description: 'All-inclusive luxury double room Umrah package: up to PKR 610,000+ depending on hotel tier and airline.',
          price: 610000,
          url: '/umrah-packages-prices',
          duration: '15 Days'
        },
        {
          id: 'umrah-land-only-7-days',
          name: '7-Day Land & Visa Only Umrah Package (Without Airfare)',
          description: 'Land and Visa only without airfare for 7 days starting around PKR 85,000 per person.',
          price: 85000,
          url: '/umrah-packages-prices',
          duration: '7 Days'
        },
        {
          id: 'umrah-land-only-14-days',
          name: '14-Day Land & Visa Only Umrah Package (Without Airfare)',
          description: 'Land and Visa only without airfare for 14 days starting around PKR 140,000 per person.',
          price: 140000,
          url: '/umrah-packages-prices',
          duration: '14 Days'
        },
        {
          id: 'umrah-land-only-21-days',
          name: '21-Day Land & Visa Only Umrah Package (Without Airfare)',
          description: 'Land and Visa only without airfare for 21 days starting around PKR 195,000 per person.',
          price: 195000,
          url: '/umrah-packages-prices',
          duration: '21 Days'
        },
        {
          id: 'umrah-land-only-25-days',
          name: '25-Day Land & Visa Only Umrah Package (Without Airfare)',
          description: 'Land and Visa only without airfare for 25 days starting around PKR 230,000 per person.',
          price: 230000,
          url: '/umrah-packages-prices',
          duration: '25 Days'
        }
      ],
      faqs: [
        {
          question: 'What are the 2026 All-Inclusive Umrah package prices from Pakistan?',
          answer: 'All-inclusive Umrah packages (flights, visa, hotels, transport) cost approximately PKR 235,000 to PKR 265,000 for 7-Day Budget/Group, PKR 345,000+ for 7-Day 5-Star/VIP, PKR 308,000 to PKR 392,000 for 21-Day Direct Saudi Airlines, and up to PKR 610,000+ for 15-Day Luxury Double Room.'
        },
        {
          question: 'What are the Land & Visa Only Umrah package prices without airfare?',
          answer: 'Land & Visa Only Umrah packages without airfare start around PKR 85,000 for 7 days, PKR 140,000 for 14 days, PKR 195,000 for 21 days, and PKR 230,000 for 25 days per person.'
        }
      ]
    },
    '/umrah-packages-lahore': {
      title: 'Umrah Packages From Lahore 2026 (PKR Rates) | Agility Travels',
      description: 'Book 2026 All-Inclusive & Land-Only Umrah packages from Lahore (LHE). 7-day budget PKR 235k-265k, 5-star VIP PKR 345k+, 21-day Direct Saudi Airlines PKR 308k-392k. Johar Town HQ.',
      keywords: 'Umrah packages Lahore 2026, Umrah packages from Lahore, 21 day Umrah package Lahore Saudi Airlines, Land only Umrah Lahore',
      ogType: 'product',
      products: [
        { id: 'lhe-7d-budget', name: '7-Day Budget Umrah Package from Lahore (LHE)', description: 'All-inclusive flights, Umrah visa, hotels & transport departing Lahore.', price: 235000, url: '/umrah-packages-lahore' },
        { id: 'lhe-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Lahore', description: 'Direct LHE-JED/MED Saudia flights: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-lahore' },
        { id: 'lhe-7d-vip', name: '7-Day 5-Star VIP Umrah Package from Lahore', description: 'Near-Haram 5-star hotels, upgraded flights & VIP KSA transport from Lahore.', price: 345000, url: '/umrah-packages-lahore' }
      ],
      faqs: [
        { question: 'What is the 2026 Umrah package price from Lahore with flights?', answer: 'All-inclusive Umrah packages from Lahore (LHE) start from PKR 235,000 to PKR 265,000 (7-day budget), PKR 345,000+ (7-day 5-star VIP), PKR 308,000 to PKR 392,000 (21-day Direct Saudi Airlines), and up to PKR 610,000+ (15-day Luxury Double).' }
      ]
    },
    '/umrah-packages-islamabad': {
      title: 'Umrah Packages From Islamabad 2026 (Direct ISB) | Agility Travels',
      description: 'Transparent 2026 Umrah packages from Islamabad & Rawalpindi (ISB) with direct Saudi Airlines & PIA flights, 5-star Haram hotels, and Land-Only packages from PKR 85,000.',
      keywords: 'Umrah packages Islamabad 2026, Umrah packages from Islamabad, Umrah agency Islamabad Rawalpindi, direct ISB Umrah flights',
      ogType: 'product',
      products: [
        { id: 'isb-7d-budget', name: '7-Day Budget Umrah Package from Islamabad (ISB)', description: 'All-inclusive flights from Islamabad International Airport, Umrah e-Visa & hotels.', price: 235000, url: '/umrah-packages-islamabad' },
        { id: 'isb-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Islamabad', description: 'Direct ISB-JED/MED Saudia departures: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-islamabad' },
        { id: 'isb-7d-vip', name: '7-Day 5-Star VIP Umrah Package from Islamabad', description: '5-star Haram courtyard hotels & direct ISB flights for Islamabad & Rawalpindi families.', price: 345000, url: '/umrah-packages-islamabad' }
      ],
      faqs: [
        { question: 'How much do 2026 Umrah packages from Islamabad (ISB) cost?', answer: '2026 All-Inclusive Umrah packages departing Islamabad (ISB) range from PKR 235,000–265,000 (7-day budget) to PKR 345,000+ (7-day VIP) and PKR 308,000–392,000 (21-day Direct Saudi Airlines). Land & Visa Only packages start at PKR 85,000.' }
      ]
    },
    '/umrah-packages-karachi': {
      title: 'Umrah Packages From Karachi 2026 (Direct KHI) | Agility Travels',
      description: 'Compare 2026 Umrah packages from Karachi (KHI) with 4-hour direct Jeddah flights, 7-day budget PKR 235k-265k, 21-day Direct Saudia PKR 308k-392k & Land-Only from PKR 85k.',
      keywords: 'Umrah packages Karachi 2026, cheap Umrah packages from Karachi, KHI to Jeddah Umrah packages, Land only Umrah Karachi',
      ogType: 'product',
      products: [
        { id: 'khi-7d-budget', name: '7-Day Budget Umrah Package from Karachi (KHI)', description: 'Direct KHI-JED flights under 4 hours with Umrah e-Visa, hotels & KSA transport.', price: 235000, url: '/umrah-packages-karachi' },
        { id: 'khi-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Karachi', description: 'Direct KHI Saudi Airlines package: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-karachi' },
        { id: 'khi-land-only', name: '7-Day Land & Visa Only Umrah Package from Karachi', description: 'Without airfare: Umrah e-Visa, BRN hotels & KSA ground transfers from PKR 85,000.', price: 85000, url: '/umrah-packages-karachi' }
      ],
      faqs: [
        { question: 'What are the cheapest 2026 Umrah packages from Karachi?', answer: 'All-inclusive 7-Day Budget Umrah packages from Karachi (KHI) start from PKR 235,000–265,000 per person. Land & Visa Only packages (without airfare) start at PKR 85,000.' }
      ]
    },
    '/umrah-packages-sargodha': {
      title: 'Umrah Packages From Sargodha 2026 (LHE & ISB) | Agility Travels',
      description: 'Book 2026 family Umrah packages from Sargodha with M-2 airport transfers to Lahore (LHE) & Islamabad (ISB), online document filing & wholesale PKR rates from PKR 85k–235k.',
      keywords: 'Umrah packages Sargodha 2026, Umrah travel agency Sargodha, family Umrah from Sargodha, Sargodha to Lahore airport Umrah',
      ogType: 'product',
      products: [
        { id: 'sgd-7d-budget', name: '7-Day Budget Umrah Package from Sargodha (via LHE/ISB)', description: 'Wholesale Lahore/Islamabad PKR rates with optional M-2 Sargodha transfers & online filing.', price: 235000, url: '/umrah-packages-sargodha' },
        { id: 'sgd-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Sargodha', description: '21-day Saudia flights via LHE or ISB: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-sargodha' }
      ],
      faqs: [
        { question: 'Which airport is best for Umrah packages from Sargodha?', answer: 'Sargodha pilgrims can depart from either Lahore (LHE) or Islamabad (ISB) via the M-2 Motorway (~2.5 hours each). Agility Travels compares both airports to secure the lowest PKR rate.' }
      ]
    },
    '/dubai-via-umrah-visa': {
      title: 'Dubai via Umrah Visa & Combo Packages 2026 | Agility Travels',
      description: 'Combine Dubai & Umrah from Pakistan (Lahore, Islamabad, Karachi, Sargodha). Compare 30/60-day UAE Visit Visa, 96-hour stopover & Saudi Umrah e-Visa combos from PKR 325,000.',
      keywords: 'Dubai via Umrah visa Pakistan, Umrah package via Dubai from Lahore Islamabad Karachi, UAE visit visa and Umrah combo 2026, 96 hour Dubai transit Umrah visa',
      ogType: 'product',
      products: [
        { id: 'dubai-umrah-12d', name: '12-Day Dubai + Umrah Combo Package (Pakistan)', description: '3 nights Dubai + 9 nights Makkah & Madinah with UAE Visit Visa, Saudi Umrah e-Visa & flights.', price: 325000, url: '/dubai-via-umrah-visa' },
        { id: 'dubai-umrah-14d-vip', name: '14-Day Family Dubai + 5-Star Umrah Combo', description: '4 nights Dubai + 10 nights 5-star Haram hotels with Emirates/flydubai routing & dual visas.', price: 445000, url: '/dubai-via-umrah-visa' },
        { id: 'dubai-umrah-land-only', name: 'Dubai + Umrah Land & Dual-Visa Only (Without Airfare)', description: '30-Day UAE Visit Visa + Saudi Umrah e-Visa + Dubai & Makkah/Madinah hotels.', price: 145000, url: '/dubai-via-umrah-visa' }
      ],
      faqs: [
        { question: 'Can Pakistani passport holders perform Umrah via Dubai in 2026?', answer: 'Yes. Pakistani travelers departing Lahore, Islamabad, Karachi, or Sargodha can combine a 30/60-day UAE Visit Visa (from PKR 29,500) with a Saudi Umrah e-Visa or 1-Year Golden Visa through Agility Travels.' }
      ]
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
      areaServed: [
        { '@type': 'City', name: 'Lahore' },
        { '@type': 'City', name: 'Islamabad' },
        { '@type': 'City', name: 'Rawalpindi' },
        { '@type': 'City', name: 'Karachi' },
        { '@type': 'City', name: 'Sargodha' },
        { '@type': 'Country', name: 'Pakistan' }
      ],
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
            name: '7-Day Budget / Group All-Inclusive Umrah Package',
            price: 235000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-packages-prices`
          },
          {
            '@type': 'Offer',
            name: '7-Day 5-Star / VIP All-Inclusive Umrah Package',
            price: 345000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-packages-prices`
          },
          {
            '@type': 'Offer',
            name: '21-Day Direct Saudi Airlines Umrah Package',
            price: 308000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-packages-prices`
          },
          {
            '@type': 'Offer',
            name: '15-Day Luxury / Double Room Umrah Package',
            price: 610000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-packages-prices`
          },
          {
            '@type': 'Offer',
            name: '7-Day Land & Visa Only Umrah Package (Without Airfare)',
            price: 85000,
            priceCurrency: 'PKR',
            url: `${domain}/umrah-packages-prices`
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

    const graph: any[] = [
      travelAgencyNode,
      {
        '@type': 'ImageObject',
        '@id': `${canonicalUrl}#primaryimage`,
        contentUrl:
          (Array.isArray(dynamicPackage?.images) && dynamicPackage.images[0]) ||
          'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200',
        name: seoData.title,
        description: seoData.description,
        representativeOfPage: true
      }
    ];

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

    if (seoData.faqs && seoData.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: seoData.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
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

  // Live SEO Strategy & Progress Roundup Report Endpoint
  app.get("/api/seo/report", async (_req, res) => {
    try {
      let dynamicPackageCount = 0;
      let dynamicBlogCount = 0;
      let dynamicPackageImagesCount = 0;

      const db = getFirestoreDb();
      if (db) {
        try {
          const timeoutPromise = new Promise<void>((_, reject) =>
            setTimeout(() => reject(new Error("Firestore SEO report lookup timed out")), 2500)
          );
          await Promise.race([
            (async () => {
              const [pkgSnap, blogSnap] = await Promise.all([
                getDocs(collection(db, "packages")),
                getDocs(collection(db, "blogs")),
              ]);
              dynamicPackageCount = pkgSnap.size;
              dynamicBlogCount = blogSnap.size;
              pkgSnap.forEach((docSnap) => {
                const d = docSnap.data() as any;
                if (Array.isArray(d?.images)) {
                  dynamicPackageImagesCount += d.images.filter(
                    (u: any) => typeof u === "string" && u.startsWith("http")
                  ).length;
                }
              });
            })(),
            timeoutPromise,
          ]);
        } catch (dbErr) {
          console.warn("SEO report Firestore count fallback:", dbErr);
        }
      }

      const sitemapByPath = new Map(STATIC_SITEMAP_ENTRIES.map((e) => [e.path, e]));
      const publicRoutes = Object.entries(ROUTE_SEO_MAP)
        .filter(([, meta]) => !meta.noindex)
        .map(([routePath, meta]) => {
          const sitemapEntry = sitemapByPath.get(routePath);
          return {
            path: routePath,
            title: meta.title,
            titleLength: meta.title.length,
            descriptionLength: meta.description.length,
            inSitemap: Boolean(sitemapEntry),
            priority: sitemapEntry?.priority || null,
            changefreq: sitemapEntry?.changefreq || null,
            productSchemaCount: meta.products?.length || 0,
            faqSchemaCount: meta.faqs?.length || 0,
            imageSitemapCount: sitemapEntry?.images?.length || 0,
            ogType: meta.ogType || "website",
          };
        });

      const staticImageSitemapCount = STATIC_SITEMAP_ENTRIES.reduce(
        (sum, entry) => sum + (entry.images?.length || 0),
        0
      );

      let lastPingState: { updatedAt?: string; lastNotifiedAt?: string; urlsCount?: number } | null = null;
      const statePath = path.join(process.cwd(), ".seo-sitemap-state.json");
      if (fs.existsSync(statePath)) {
        try {
          const rawState = JSON.parse(fs.readFileSync(statePath, "utf-8"));
          lastPingState = {
            updatedAt: rawState.updatedAt,
            lastNotifiedAt: rawState.lastNotifiedAt,
            urlsCount: Array.isArray(rawState.urls) ? rawState.urls.length : 0,
          };
        } catch {
          // Ignore malformed local state cache
        }
      }

      const storageRulesExists = fs.existsSync(path.join(process.cwd(), "storage.rules"));
      const storageCorsExists = fs.existsSync(path.join(process.cwd(), "storage-cors.json"));

      res.json({
        success: true,
        generatedAt: new Date().toISOString(),
        domain: SITE_DOMAIN,
        summary: {
          indexedStaticRoutes: publicRoutes.length,
          sitemapStaticUrls: STATIC_SITEMAP_ENTRIES.length,
          dynamicPackagesIndexed: dynamicPackageCount,
          dynamicBlogsIndexed: dynamicBlogCount,
          totalSitemapUrls: STATIC_SITEMAP_ENTRIES.length + dynamicPackageCount + dynamicBlogCount,
          sitemapImageEntries: staticImageSitemapCount + dynamicPackageImagesCount,
          productSchemasConfigured: publicRoutes.reduce((sum, r) => sum + r.productSchemaCount, 0),
          faqSchemasConfigured: publicRoutes.reduce((sum, r) => sum + r.faqSchemaCount, 0),
          regionalHubsActive: 4,
          areaServedCities: ["Lahore", "Islamabad", "Rawalpindi", "Karachi", "Sargodha"],
        },
        readiness: {
          geminiAiConfigured: Boolean(process.env.GEMINI_API_KEY),
          gscServiceAccountConfigured: Boolean(
            process.env.GSC_SERVICE_ACCOUNT_JSON ||
              process.env.GOOGLE_APPLICATION_CREDENTIALS ||
              (process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY)
          ),
          bingWebmasterConfigured: Boolean(process.env.BING_WEBMASTER_API_KEY),
          indexNowConfigured: Boolean(process.env.INDEXNOW_KEY),
          storageRulesConfigured: storageRulesExists,
          storageCorsConfigured: storageCorsExists,
          llmsTxtEnabled: true,
          imageSitemapEnabled: true,
          lastPingState,
        },
        routes: publicRoutes,
      });
    } catch (err: any) {
      console.error("SEO Report Error:", err);
      res.status(500).json({ error: "Failed to compile SEO audit report: " + (err?.message || "Unknown error") });
    }
  });

  app.get("/sitemap.xml", async (req, res) => {
    res.header("Content-Type", "application/xml");

    const today = new Date().toISOString().split('T')[0];
    const dynamicEntries: SitemapEntry[] = [];
    try {
      const db = getFirestoreDb();
      if (db) {
        const querySnapshot = await getDocs(collection(db, "packages"));
        querySnapshot.forEach((d) => {
          const pkgData = d.data() as any;
          const pkgImages = Array.isArray(pkgData?.images)
            ? pkgData.images
                .filter((u: any) => typeof u === 'string' && u.startsWith('http'))
                .slice(0, 3)
                .map((loc: string, idx: number) => ({
                  loc,
                  title: `${pkgData?.title || 'Umrah Package'} ${idx > 0 ? `View ${idx + 1}` : ''} — Agility Travels Pakistan`.trim(),
                }))
            : undefined;
          dynamicEntries.push({
            path: `/package/${d.id}`,
            changefreq: "weekly",
            priority: "0.8",
            images: pkgImages && pkgImages.length > 0 ? pkgImages : undefined,
          });
        });
        const blogSnapshot = await getDocs(collection(db, "blogs"));
        blogSnapshot.forEach((d) => {
          const blogData = d.data() as any;
          dynamicEntries.push({
            path: `/blog/${d.id}`,
            changefreq: "weekly",
            priority: "0.6",
            images:
              typeof blogData?.imageUrl === 'string' && blogData.imageUrl.startsWith('http')
                ? [{ loc: blogData.imageUrl, title: `${blogData?.title || 'Travel Guide'} — Agility Travels` }]
                : undefined,
          });
        });
      }
    } catch (err) {
      console.error("Failed to fetch dynamic items for sitemap.xml:", err);
    }

    const seenPaths = new Set<string>();
    const allEntries: SitemapEntry[] = [];
    for (const entry of [...STATIC_SITEMAP_ENTRIES, ...dynamicEntries]) {
      if (!seenPaths.has(entry.path)) {
        seenPaths.add(entry.path);
        allEntries.push(entry);
      }
    }

    res.send(buildSitemapXml(allEntries, today, SITE_DOMAIN));
  });

  app.get("/:indexNowKey.txt", (req, res, next) => {
    const configuredKey = process.env.INDEXNOW_KEY?.trim();
    if (configuredKey && req.params.indexNowKey === configuredKey) {
      res.header("Content-Type", "text/plain");
      return res.send(configuredKey);
    }
    return next();
  });

  app.get("/llms.txt", (req, res) => {
    res.header("Content-Type", "text/plain; charset=utf-8");
    res.send(`# Agility Travels — Umrah Packages, Pricing & Visa Services (Lahore, Pakistan)

> Official rate card and booking details for Agility Travels (2nd Floor 315 Block N, Johar Town, Lahore, Pakistan).
> Phone / WhatsApp: +92 315 425 6263 (0315 425 6263) | Website: https://agilitytravels.com

## Primary Pricing & Regional SEO Pages
- [2026 Umrah Packages & PKR Price List](https://agilitytravels.com/umrah-packages-prices)
- [Umrah Packages from Lahore (LHE)](https://agilitytravels.com/umrah-packages-lahore)
- [Umrah Packages from Islamabad & Rawalpindi (ISB)](https://agilitytravels.com/umrah-packages-islamabad)
- [Umrah Packages from Karachi (KHI)](https://agilitytravels.com/umrah-packages-karachi)
- [Umrah Packages from Sargodha (via LHE/ISB)](https://agilitytravels.com/umrah-packages-sargodha)
- [Dubai via Umrah Visa & Multi-Country Combo Packages](https://agilitytravels.com/dubai-via-umrah-visa)
- [Live Umrah Packages](https://agilitytravels.com/packages/umrah)
- [1-Year Multiple-Entry Umrah Golden Visa](https://agilitytravels.com/umrah-golden-visa)
- [Umrah Packages Without Ticket & Visa Only](https://agilitytravels.com/umrah-without-ticket)
- [Nusuk App Requirements 2026](https://agilitytravels.com/nusuk-umrah-2026)
- [Dubai & Saudi Visit Visas](https://agilitytravels.com/packages/visa)

## All-Inclusive Umrah Packages (Flights, Visa, Hotels, Transport) — Lahore, Islamabad, Karachi & Sargodha
- 7-Day Budget / Group: ~PKR 235,000 to PKR 265,000 per person (quad sharing or 3-star hotels).
- 7-Day 5-Star / VIP: ~PKR 345,000+ per person (closer to Haram or upgraded flights/transport).
- 21-Day Package (Direct Saudi Airlines): ~PKR 308,000 (sharing), PKR 318,000 (quad), PKR 342,000 (triple), or PKR 392,000 (double) per person.
- 15-Day Luxury / Double Room: Up to PKR 610,000+ per person depending on hotel tier and airline.

## Dubai via Umrah Visa & Multi-Country Combos (2026)
- 12-Day Dubai + Umrah Combo (3 Nights Dubai + 9 Nights KSA, All-Inclusive): From PKR 325,000 per person.
- 14-Day Family Dubai + 5-Star Umrah Combo: From PKR 445,000 per person.
- Dubai + Umrah Land & Dual-Visa Only (Without Airfare): From PKR 145,000 per person.

## Land & Visa Only Umrah Packages (Without Airfare)
- 7 Days: Starting around PKR 85,000 per person.
- 14 Days: Starting around PKR 140,000 per person.
- 21 Days: Starting around PKR 195,000 per person.
- 25 Days: Starting around PKR 230,000 per person.

## Visa Only & Tourist Visas
- Umrah Visa Only (2026): From PKR 56,000
- 1-Year Multiple-Entry Umrah Golden Visa (365 Days): From PKR 45,000
- Dubai Visit Visa (UAE) 30 Days: From PKR 29,500
- Dubai Visit Visa (UAE) 60 Days: From PKR 44,000
`);
  });

  app.get("/robots.txt", (req, res) => {
    res.header("Content-Type", "text/plain");
    res.send(`User-agent: *
Allow: /
Allow: /umrah-packages-prices
Allow: /umrah-packages-lahore
Allow: /umrah-packages-islamabad
Allow: /umrah-packages-karachi
Allow: /umrah-packages-sargodha
Allow: /dubai-via-umrah-visa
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
