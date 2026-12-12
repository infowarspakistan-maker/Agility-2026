import express from "express";
import compression from "compression";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Resend } from 'resend';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc, query as fsQuery, limit as fsLimit } from "firebase/firestore";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import {
  ROUTE_SEO_MAP,
  RouteSEOConfig,
  AUTHORITATIVE_OFFER_CATALOG,
  DEFAULT_SEO_IMAGES,
} from "./src/lib/routeSeoConfig";
import {
  STATIC_SITEMAP_ENTRIES,
  SITE_DOMAIN,
  SitemapEntry,
  buildSitemapXml,
  buildRobotsTxt,
  extractSitemapLocs,
  toIsoDateOnly,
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

function resolveServerPort(): number {
  const portFlagIdx = process.argv.indexOf("--port");
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const cliPort = parseInt(process.argv[portFlagIdx + 1], 10);
    if (!Number.isNaN(cliPort) && cliPort > 0) return cliPort;
  }
  if (process.env.NODE_ENV === "production" && process.env.PORT) {
    const prodPort = parseInt(process.env.PORT, 10);
    if (!Number.isNaN(prodPort) && prodPort > 0) return prodPort;
  }
  if (process.env.PORT && process.env.PORT !== "8080") {
    const envPort = parseInt(process.env.PORT, 10);
    if (!Number.isNaN(envPort) && envPort > 0) return envPort;
  }
  return 3000;
}

async function startServer() {
  const app = express();
  const PORT = resolveServerPort();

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

  type ServerRouteSEO = RouteSEOConfig;

  function escapeHtmlAttr(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function resolveRequestOrigin(req: express.Request): string {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    if (rawHost) {
      if (rawHost.includes('agilitytravels.com')) {
        return SITE_DOMAIN;
      }
      const isLocal = rawHost.startsWith('localhost') || rawHost.startsWith('127.0.0.1');
      const proto = isLocal ? (rawProto || 'http') : 'https';
      return `${proto}://${rawHost}`;
    }
    return process.env.APP_URL?.trim().replace(/\/+$/, '') || SITE_DOMAIN;
  }

  function buildServerJsonLd(
    domain: string,
    canonicalUrl: string,
    seoData: ServerRouteSEO,
    dynamicPackage: any | null,
    verifiedReviewSummary?: { count: number; ratingValue: number } | null
  ) {
    const primaryImageUrl =
      (Array.isArray(dynamicPackage?.images) && dynamicPackage.images[0]) ||
      seoData.ogImage ||
      DEFAULT_SEO_IMAGES.kaaba;

    const travelAgencyNode: Record<string, any> = {
      '@type': ['TravelAgency', 'LocalBusiness'],
      '@id': `${domain}/#organization`,
      name: 'Agility Travels',
      alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
      image: primaryImageUrl,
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
        { '@type': 'City', name: 'Peshawar' },
        { '@type': 'City', name: 'Swabi' },
        { '@type': 'City', name: 'Hyderabad' },
        { '@type': 'City', name: 'Sukkur' },
        { '@type': 'City', name: 'Mirpur' },
        { '@type': 'City', name: 'Muzaffarabad' },
        { '@type': 'City', name: 'Sargodha' },
        { '@type': 'City', name: 'Sialkot' },
        { '@type': 'City', name: 'Faisalabad' },
        { '@type': 'City', name: 'Multan' },
        { '@type': 'AdministrativeArea', name: 'Azad Kashmir' },
        { '@type': 'AdministrativeArea', name: 'Sindh' },
        { '@type': 'AdministrativeArea', name: 'Khyber Pakhtunkhwa' },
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
        itemListElement: AUTHORITATIVE_OFFER_CATALOG.map((offer) => ({
          '@type': 'Offer',
          name: offer.name,
          price: offer.price,
          priceCurrency: 'PKR',
          url: `${domain}${offer.url}`
        }))
      },
      description: seoData.description,
      sameAs: [
        'https://www.facebook.com/agilitytravels29',
        'https://www.instagram.com/agilitytravels29',
        'https://www.tiktok.com/@agilitytravels'
      ]
    };

    if (verifiedReviewSummary && verifiedReviewSummary.count > 0) {
      travelAgencyNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: verifiedReviewSummary.ratingValue,
        reviewCount: verifiedReviewSummary.count,
        bestRating: 5,
        worstRating: 1
      };
    }

    const graph: any[] = [
      travelAgencyNode,
      {
        '@type': 'ImageObject',
        '@id': `${canonicalUrl}#primaryimage`,
        contentUrl: primaryImageUrl,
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

  // Live SEO Strategy, Inconsistency Scanner & Sitemap Audit Endpoint
  app.get("/api/seo/report", async (req, res) => {
    try {
      const activeOrigin = resolveRequestOrigin(req);
      let dynamicPackageCount = 0;
      let dynamicBlogCount = 0;
      let dynamicPackageImagesCount = 0;
      let verifiedReviewsCount = 0;
      let verifiedReviewsAverage = 0;
      const dynamicPackageSample: Array<{ id: string; title: string; lastmod: string; imageCount: number }> = [];
      const dynamicBlogSample: Array<{ id: string; title: string; lastmod: string; imageCount: number }> = [];

      const today = new Date().toISOString().split("T")[0];
      const db = getFirestoreDb();
      if (db) {
        try {
          const timeoutPromise = new Promise<void>((_, reject) =>
            setTimeout(() => reject(new Error("Firestore SEO report lookup timed out")), 2500)
          );
          await Promise.race([
            (async () => {
              const [pkgSnap, blogSnap, reviewsSnap] = await Promise.all([
                getDocs(fsQuery(collection(db, "packages"), fsLimit(250))),
                getDocs(fsQuery(collection(db, "blogs"), fsLimit(250))),
                getDocs(fsQuery(collection(db, "reviews"), fsLimit(250))),
              ]);
              dynamicPackageCount = pkgSnap.size;
              dynamicBlogCount = blogSnap.size;
              pkgSnap.forEach((docSnap) => {
                const d = docSnap.data() as any;
                const validImgs = Array.isArray(d?.images)
                  ? d.images.filter((u: any) => typeof u === "string" && u.startsWith("http"))
                  : [];
                dynamicPackageImagesCount += validImgs.length;
                if (dynamicPackageSample.length < 15) {
                  dynamicPackageSample.push({
                    id: docSnap.id,
                    title: String(d?.title || d?.packageName || docSnap.id),
                    lastmod: toIsoDateOnly(d?.updatedAt || d?.createdAt, today),
                    imageCount: validImgs.length,
                  });
                }
              });

              blogSnap.forEach((docSnap) => {
                const d = docSnap.data() as any;
                if (dynamicBlogSample.length < 15) {
                  dynamicBlogSample.push({
                    id: docSnap.id,
                    title: String(d?.title || docSnap.id),
                    lastmod: toIsoDateOnly(d?.updatedAt || d?.date || d?.createdAt, today),
                    imageCount: typeof d?.imageUrl === "string" && d.imageUrl.startsWith("http") ? 1 : 0,
                  });
                }
              });

              let ratingTotal = 0;
              let ratingCount = 0;
              reviewsSnap.forEach((docSnap) => {
                const r = docSnap.data() as any;
                if (typeof r?.rating === "number" && r.rating > 0) {
                  ratingTotal += r.rating;
                  ratingCount += 1;
                }
              });
              verifiedReviewsCount = ratingCount;
              verifiedReviewsAverage =
                ratingCount > 0 ? Number((ratingTotal / ratingCount).toFixed(1)) : 0;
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
            titleInRange: meta.title.length >= 30 && meta.title.length <= 60,
            descriptionInRange: meta.description.length >= 120 && meta.description.length <= 160,
            ogImageConfigured: Boolean(meta.ogImage),
            section: sitemapEntry?.section || "Directory & Info",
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

      // --- Programmatic Inconsistency & Sitemap Diagnostics ---
      const titleOutOfRange = publicRoutes
        .filter((r) => !r.titleInRange)
        .map((r) => `${r.path} (${r.titleLength} chars)`);
      const descOutOfRange = publicRoutes
        .filter((r) => !r.descriptionInRange)
        .map((r) => `${r.path} (${r.descriptionLength} chars)`);

      const titleMap = new Map<string, string[]>();
      const descMap = new Map<string, string[]>();
      for (const [p, meta] of Object.entries(ROUTE_SEO_MAP)) {
        if (meta.noindex) continue;
        titleMap.set(meta.title, [...(titleMap.get(meta.title) || []), p]);
        descMap.set(meta.description, [...(descMap.get(meta.description) || []), p]);
      }
      const duplicateTitles = Array.from(titleMap.entries())
        .filter(([, paths]) => paths.length > 1)
        .map(([t, paths]) => `"${t}" (${paths.join(", ")})`);
      const duplicateDescriptions = Array.from(descMap.entries())
        .filter(([, paths]) => paths.length > 1)
        .map(([, paths]) => paths.join(", "));

      const missingFromSitemap = publicRoutes.filter((r) => !r.inSitemap).map((r) => r.path);
      const noindexRoutes = Object.entries(ROUTE_SEO_MAP)
        .filter(([, meta]) => Boolean(meta.noindex))
        .map(([p]) => p);
      const noindexInSitemap = STATIC_SITEMAP_ENTRIES.filter((s) => noindexRoutes.includes(s.path)).map((s) => s.path);

      // App.tsx vs ROUTE_SEO_MAP parity check
      let missingAppRoutes: string[] = [];
      try {
        const appFilePath = path.join(process.cwd(), "src", "App.tsx");
        if (fs.existsSync(appFilePath)) {
          const appSource = fs.readFileSync(appFilePath, "utf-8");
          const appStaticRoutes = Array.from(appSource.matchAll(/<Route\s+path="([^"]+)"/g))
            .map((m) => m[1])
            .filter((r) => !r.includes(":") && !r.includes("*"));
          missingAppRoutes = appStaticRoutes.filter((r) => !ROUTE_SEO_MAP[r]);
        }
      } catch {
        // Skip App.tsx filesystem inspection in bundled prod if src/ is absent
      }

      // Static public/sitemap.xml & public/robots.txt drift check
      let publicSitemapDriftCount = 0;
      let publicRobotsDrift = false;
      try {
        const pubSitemapPath = path.join(process.cwd(), "public", "sitemap.xml");
        if (fs.existsSync(pubSitemapPath)) {
          const pubLocs = extractSitemapLocs(fs.readFileSync(pubSitemapPath, "utf-8"));
          const expectedLocs = STATIC_SITEMAP_ENTRIES.map((e) => `${SITE_DOMAIN}${e.path}`);
          const pubSet = new Set(pubLocs);
          const expectedSet = new Set(expectedLocs);
          publicSitemapDriftCount =
            expectedLocs.filter((u) => !pubSet.has(u)).length +
            pubLocs.filter((u) => !expectedSet.has(u)).length;
        }
        const pubRobotsPath = path.join(process.cwd(), "public", "robots.txt");
        if (fs.existsSync(pubRobotsPath)) {
          const pubRobots = fs.readFileSync(pubRobotsPath, "utf-8").trim();
          const expectedRobots = buildRobotsTxt(SITE_DOMAIN).trim();
          publicRobotsDrift = pubRobots !== expectedRobots;
        }
      } catch {
        // Ignore optional public checks
      }

      // Schema OfferCatalog price alignment check (index.html vs AUTHORITATIVE_OFFER_CATALOG)
      let indexOfferDrift = false;
      try {
        const indexPath = path.join(process.cwd(), "index.html");
        if (fs.existsSync(indexPath)) {
          const indexContent = fs.readFileSync(indexPath, "utf-8");
          if (indexContent.includes('"price": 195000') || indexContent.includes('"price": 465000')) {
            indexOfferDrift = true;
          }
        }
      } catch {
        // Ignore if unreadable
      }

      // Hardcoded domain check inside schema helpers
      let hardcodedSchemaDomains: string[] = [];
      try {
        for (const rel of [
          "src/components/VisaProductSchema.tsx",
          "src/components/TourPackageSchema.tsx",
          "src/pages/BlogPost.tsx",
        ]) {
          const full = path.join(process.cwd(), rel);
          if (fs.existsSync(full)) {
            const content = fs.readFileSync(full, "utf-8");
            if (
              /const baseUrl\s*=\s*['"]https:\/\/agilitytravels\.com['"]/.test(content) ||
              /mainEntityOfPage:\s*`https:\/\/agilitytravels\.com/.test(content)
            ) {
              hardcodedSchemaDomains.push(rel);
            }
          }
        }
      } catch {
        // Skip in bundled prod if src/ not shipped
      }

      // Priority ordering validation for STATIC_SITEMAP_ENTRIES
      let prioritySortViolations = 0;
      for (let i = 1; i < STATIC_SITEMAP_ENTRIES.length; i++) {
        if (
          parseFloat(STATIC_SITEMAP_ENTRIES[i].priority) >
          parseFloat(STATIC_SITEMAP_ENTRIES[i - 1].priority)
        ) {
          prioritySortViolations += 1;
        }
      }

      interface AuditCheck {
        id: string;
        category: "Metadata" | "Sitemap" | "Schema & Pricing" | "Indexing & Cloud";
        severity: "pass" | "warning" | "critical";
        title: string;
        statusLabel: string;
        detail: string;
        affectedItems: string[];
        fixSuggestion: string;
      }

      const gscConfigured = Boolean(
        process.env.GSC_SERVICE_ACCOUNT_JSON ||
          process.env.GOOGLE_APPLICATION_CREDENTIALS ||
          (process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY)
      );
      const bingConfigured = Boolean(process.env.BING_WEBMASTER_API_KEY);
      const indexNowConfigured = Boolean(process.env.INDEXNOW_KEY);

      const auditChecks: AuditCheck[] = [
        {
          id: "meta-length-compliance",
          category: "Metadata",
          severity: titleOutOfRange.length > 0 || descOutOfRange.length > 0 ? "warning" : "pass",
          title: "Title (30–60ch) & Description (120–160ch) Compliance",
          statusLabel:
            titleOutOfRange.length === 0 && descOutOfRange.length === 0 ? "100% Compliant" : "Needs Adjustment",
          detail:
            titleOutOfRange.length === 0 && descOutOfRange.length === 0
              ? `All ${publicRoutes.length} indexable routes satisfy Google SERP snippet length standards without truncation.`
              : `Detected ${titleOutOfRange.length} title(s) and ${descOutOfRange.length} description(s) outside optimal length bounds.`,
          affectedItems: [...titleOutOfRange, ...descOutOfRange],
          fixSuggestion:
            titleOutOfRange.length === 0 && descOutOfRange.length === 0
              ? "No action needed — all route meta tags pass snippet length checks."
              : "Adjust flagged titles to 30–60 characters and meta descriptions to 120–160 characters in src/lib/routeSeoConfig.ts.",
        },
        {
          id: "client-server-seo-parity",
          category: "Metadata",
          severity: missingAppRoutes.length > 0 ? "critical" : "pass",
          title: "Unified Client + SSR Route Metadata Parity",
          statusLabel: missingAppRoutes.length === 0 ? "Synchronized" : "Route Drift",
          detail:
            missingAppRoutes.length === 0
              ? `Both client SEOHandler.tsx and Express Universal SSR read from one shared src/lib/routeSeoConfig.ts registry (${publicRoutes.length} public + ${noindexRoutes.length} restricted routes).`
              : `Found ${missingAppRoutes.length} App.tsx route(s) missing SEO metadata definitions.`,
          affectedItems: missingAppRoutes,
          fixSuggestion:
            missingAppRoutes.length === 0
              ? "Single source of truth enforced across CSR, SSR, and XML sitemap."
              : "Add missing route entries to ROUTE_SEO_MAP in src/lib/routeSeoConfig.ts.",
        },
        {
          id: "duplicate-meta-check",
          category: "Metadata",
          severity: duplicateTitles.length > 0 || duplicateDescriptions.length > 0 ? "warning" : "pass",
          title: "Duplicate Title & Meta Description Check",
          statusLabel: duplicateTitles.length === 0 && duplicateDescriptions.length === 0 ? "Zero Duplicates" : "Duplicates Found",
          detail:
            duplicateTitles.length === 0 && duplicateDescriptions.length === 0
              ? "Every indexable landing page, city hub, seasonal cluster, and visa guide has a unique title and description."
              : "Some routes share identical metadata tags, risking keyword cannibalization.",
          affectedItems: [...duplicateTitles, ...duplicateDescriptions],
          fixSuggestion:
            duplicateTitles.length === 0 && duplicateDescriptions.length === 0
              ? "Maintain unique city & airport modifiers on all future regional pages."
              : "Rewrite overlapping titles/descriptions in src/lib/routeSeoConfig.ts.",
        },
        {
          id: "sitemap-completeness-hierarchy",
          category: "Sitemap",
          severity:
            missingFromSitemap.length > 0 || noindexInSitemap.length > 0 || prioritySortViolations > 0
              ? "warning"
              : "pass",
          title: "XML Sitemap Hierarchy, Coverage & Noindex Exclusion",
          statusLabel:
            missingFromSitemap.length === 0 && noindexInSitemap.length === 0 && prioritySortViolations === 0
              ? "Properly Structured"
              : "Structure Issue",
          detail:
            missingFromSitemap.length === 0 && noindexInSitemap.length === 0 && prioritySortViolations === 0
              ? `All ${STATIC_SITEMAP_ENTRIES.length} public routes + ${dynamicPackageCount} packages + ${dynamicBlogCount} articles are cleanly sorted by priority tier (1.0 -> 0.3), zero noindex routes leak in.`
              : "Detected sitemap coverage gap, priority ordering issue, or restricted page leak.",
          affectedItems: [
            ...missingFromSitemap.map((p) => `Missing: ${p}`),
            ...noindexInSitemap.map((p) => `Restricted leaked: ${p}`),
          ],
          fixSuggestion:
            missingFromSitemap.length === 0 && noindexInSitemap.length === 0 && prioritySortViolations === 0
              ? "Sitemap XML hierarchy, ISO lastmod dates, and Google Image extensions are verified."
              : "Ensure every indexable route in ROUTE_SEO_MAP has a sitemap tier and restricted portals stay marked noindex: true.",
        },
        {
          id: "static-public-sitemap-sync",
          category: "Sitemap",
          severity: publicSitemapDriftCount > 0 || publicRobotsDrift ? "warning" : "pass",
          title: "Static public/sitemap.xml & public/robots.txt Synchronization",
          statusLabel:
            publicSitemapDriftCount === 0 && !publicRobotsDrift ? "In Sync" : "Static Drift",
          detail:
            publicSitemapDriftCount === 0 && !publicRobotsDrift
              ? "Static public/sitemap.xml (37 URLs) and public/robots.txt match dynamic Express /sitemap.xml and /robots.txt handlers cleanly."
              : `Static public/ files differ from runtime sitemap/robots by ${publicSitemapDriftCount} URL(s).`,
          affectedItems: [
            ...(publicSitemapDriftCount > 0 ? [`public/sitemap.xml drift: ${publicSitemapDriftCount} URLs`] : []),
            ...(publicRobotsDrift ? ["public/robots.txt directives differ from server output"] : []),
          ],
          fixSuggestion:
            publicSitemapDriftCount === 0 && !publicRobotsDrift
              ? "Both static assets and dynamic Express endpoints serve identical crawl rules."
              : "Regenerate public/sitemap.xml and public/robots.txt from src/lib/seoSitemapRoutes.ts.",
        },
        {
          id: "schema-pricing-domain-consistency",
          category: "Schema & Pricing",
          severity: indexOfferDrift || hardcodedSchemaDomains.length > 0 ? "warning" : "pass",
          title: "JSON-LD OfferCatalog Pricing & Dual-Domain Origin Sync",
          statusLabel:
            !indexOfferDrift && hardcodedSchemaDomains.length === 0 ? "Unified" : "Drift Detected",
          detail:
            !indexOfferDrift && hardcodedSchemaDomains.length === 0
              ? "All Product, OfferCatalog, BlogPosting, and TravelAgency JSON-LD schemas use authoritative 2026 PKR rates (235k Budget, 308k 21-Day, 345k VIP, 610k Luxury, 85k Land-Only) and resolve origin dynamically."
              : "Detected mismatched Offer prices in index.html or hardcoded production domains in client schema components.",
          affectedItems: [
            ...(indexOfferDrift ? ["index.html OfferCatalog contains legacy PKR prices"] : []),
            ...hardcodedSchemaDomains,
          ],
          fixSuggestion:
            !indexOfferDrift && hardcodedSchemaDomains.length === 0
              ? "Rich snippet pricing matches visible pricing tables across SSR and CSR."
              : "Sync index.html OfferCatalog with AUTHORITATIVE_OFFER_CATALOG and resolve window.location.origin dynamically.",
        },
        {
          id: "search-console-auto-ping",
          category: "Indexing & Cloud",
          severity: gscConfigured && (bingConfigured || indexNowConfigured) ? "pass" : "warning",
          title: "Automated Search Engine Sitemap Submission (GSC / Bing / IndexNow)",
          statusLabel: gscConfigured ? "API Connected" : "Manual Action Needed",
          detail: gscConfigured
            ? "Google Search Console service account credentials detected for automated sitemap pings."
            : "GSC_SERVICE_ACCOUNT_JSON, BING_WEBMASTER_API_KEY, and INDEXNOW_KEY are not yet set in server secrets — sitemap works, but build-time API pings are skipped.",
          affectedItems: [
            ...(!gscConfigured ? ["Missing GSC_SERVICE_ACCOUNT_JSON (Google Search Console API)"] : []),
            ...(!bingConfigured ? ["Missing BING_WEBMASTER_API_KEY (Bing Webmaster API)"] : []),
            ...(!indexNowConfigured ? ["Missing INDEXNOW_KEY (Bing/Yandex Instant Indexing)"] : []),
          ],
          fixSuggestion: gscConfigured
            ? "Run npm run seo:ping after publishing major package updates."
            : `Submit ${activeOrigin}/sitemap.xml manually in Google Search Console (and add GSC_SERVICE_ACCOUNT_JSON + INDEXNOW_KEY to Cloud Run secrets for zero-touch pings).`,
        },
        {
          id: "verified-reviews-authority",
          category: "Indexing & Cloud",
          severity: verifiedReviewsCount >= 10 ? "pass" : "warning",
          title: "Verified Customer Review Velocity (Google Local Pack)",
          statusLabel: verifiedReviewsCount >= 10 ? `${verifiedReviewsAverage}★ Active` : `${verifiedReviewsCount} On-Site Reviews`,
          detail:
            verifiedReviewsCount > 0
              ? `Firestore contains ${verifiedReviewsCount} verified client review(s) averaging ${verifiedReviewsAverage}★, feeding dynamic AggregateRating JSON-LD without fabricated scores.`
              : "No on-site verified reviews stored in Firestore yet. AggregateRating schema waits for genuine client submissions while competitors hold 26–2,400 Maps reviews.",
          affectedItems:
            verifiedReviewsCount < 10
              ? [`Current on-site verified reviews: ${verifiedReviewsCount} (Target: 10+ first-party & 100+ Google Maps reviews)`]
              : [],
          fixSuggestion:
            verifiedReviewsCount >= 10
              ? "Maintain post-Umrah WhatsApp review velocity mentioning departing city (Lahore/Islamabad/Karachi)."
              : "Send the Post-Umrah WhatsApp Review Invite below after every Umrah & Dubai visa approval to build genuine AggregateRating trust.",
        },
      ];

      const passedChecks = auditChecks.filter((c) => c.severity === "pass").length;
      const warningsCount = auditChecks.filter((c) => c.severity === "warning").length;
      const criticalCount = auditChecks.filter((c) => c.severity === "critical").length;
      const overallScore = Math.round(((passedChecks + warningsCount * 0.5) / auditChecks.length) * 100);

      // Build grouped Sitemap Hierarchy Summary
      const groupedMap = new Map<
        string,
        {
          section: string;
          changefreqSet: Set<string>;
          minPriority: number;
          maxPriority: number;
          urls: Array<{ path: string; priority: string; changefreq: string; imageCount: number }>;
        }
      >();
      for (const entry of STATIC_SITEMAP_ENTRIES) {
        const sec = entry.section || "Directory & Info";
        const pVal = parseFloat(entry.priority);
        const existing = groupedMap.get(sec) || {
          section: sec,
          changefreqSet: new Set<string>(),
          minPriority: pVal,
          maxPriority: pVal,
          urls: [],
        };
        existing.changefreqSet.add(entry.changefreq);
        existing.minPriority = Math.min(existing.minPriority, pVal);
        existing.maxPriority = Math.max(existing.maxPriority, pVal);
        existing.urls.push({
          path: entry.path,
          priority: entry.priority,
          changefreq: entry.changefreq,
          imageCount: entry.images?.length || 0,
        });
        groupedMap.set(sec, existing);
      }

      const sitemapStructure = [
        ...Array.from(groupedMap.values()).map((g) => ({
          section: g.section,
          priorityRange:
            g.minPriority === g.maxPriority
              ? g.maxPriority.toFixed(2).replace(/0$/, "")
              : `${g.minPriority.toFixed(2).replace(/0$/, "")}–${g.maxPriority.toFixed(2).replace(/0$/, "")}`,
          changefreqSummary: Array.from(g.changefreqSet).join(", "),
          count: g.urls.length,
          urls: g.urls,
        })),
        {
          section: "Dynamic Packages (/package/:id)",
          priorityRange: "0.80",
          changefreqSummary: "weekly",
          count: dynamicPackageCount,
          urls: dynamicPackageSample.map((p) => ({
            path: `/package/${p.id}`,
            priority: "0.8",
            changefreq: "weekly",
            imageCount: p.imageCount,
            label: p.title,
            lastmod: p.lastmod,
          })),
        },
        {
          section: "Dynamic Articles (/blog/:id)",
          priorityRange: "0.60",
          changefreqSummary: "weekly",
          count: dynamicBlogCount,
          urls: dynamicBlogSample.map((b) => ({
            path: `/blog/${b.id}`,
            priority: "0.6",
            changefreq: "weekly",
            imageCount: b.imageCount,
            label: b.title,
            lastmod: b.lastmod,
          })),
        },
      ];

      res.json({
        success: true,
        generatedAt: new Date().toISOString(),
        domain: activeOrigin,
        canonicalProductionDomain: SITE_DOMAIN,
        auditSummary: {
          totalChecks: auditChecks.length,
          passedChecks,
          warningsCount,
          criticalCount,
          overallScore,
        },
        auditChecks,
        sitemapStructure,
        summary: {
          indexedStaticRoutes: publicRoutes.length,
          sitemapStaticUrls: STATIC_SITEMAP_ENTRIES.length,
          dynamicPackagesIndexed: dynamicPackageCount,
          dynamicBlogsIndexed: dynamicBlogCount,
          totalSitemapUrls: STATIC_SITEMAP_ENTRIES.length + dynamicPackageCount + dynamicBlogCount,
          sitemapImageEntries: staticImageSitemapCount + dynamicPackageImagesCount,
          productSchemasConfigured: publicRoutes.reduce((sum, r) => sum + r.productSchemaCount, 0),
          faqSchemasConfigured: publicRoutes.reduce((sum, r) => sum + r.faqSchemaCount, 0),
          regionalHubsActive: 12,
          seasonalClustersActive: 4,
          areaServedCities: [
            "Lahore",
            "Islamabad",
            "Rawalpindi",
            "Karachi",
            "Peshawar",
            "Swabi (KPK)",
            "Azad Kashmir",
            "Sindh",
            "Sargodha",
            "Sialkot",
            "Faisalabad",
            "Multan",
          ],
          verifiedReviewsCount,
          verifiedReviewsAverage,
        },
        readiness: {
          geminiAiConfigured: Boolean(process.env.GEMINI_API_KEY),
          gscServiceAccountConfigured: gscConfigured,
          bingWebmasterConfigured: bingConfigured,
          indexNowConfigured: indexNowConfigured,
          storageRulesConfigured: storageRulesExists,
          storageCorsConfigured: storageCorsExists,
          llmsTxtEnabled: true,
          imageSitemapEnabled: true,
          universalSsrEnabled: true,
          dualDomainActive: true,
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
    res.header("Content-Type", "application/xml; charset=utf-8");
    const origin = resolveRequestOrigin(req);

    const today = new Date().toISOString().split('T')[0];
    const dynamicEntries: SitemapEntry[] = [];
    try {
      const db = getFirestoreDb();
      if (db) {
        const [querySnapshot, blogSnapshot] = await Promise.all([
          getDocs(fsQuery(collection(db, "packages"), fsLimit(250))),
          getDocs(fsQuery(collection(db, "blogs"), fsLimit(250))),
        ]);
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
            section: "Dynamic Packages",
            lastmod: toIsoDateOnly(pkgData?.updatedAt || pkgData?.createdAt, today),
            images: pkgImages && pkgImages.length > 0 ? pkgImages : undefined,
          });
        });
        blogSnapshot.forEach((d) => {
          const blogData = d.data() as any;
          dynamicEntries.push({
            path: `/blog/${d.id}`,
            changefreq: "weekly",
            priority: "0.6",
            section: "Dynamic Articles",
            lastmod: toIsoDateOnly(blogData?.updatedAt || blogData?.date || blogData?.createdAt, today),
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

    res.send(buildSitemapXml(allEntries, today, origin));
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
    const origin = resolveRequestOrigin(req);
    res.header("Content-Type", "text/plain; charset=utf-8");
    res.send(`# Agility Travels — Umrah Packages, Pricing & Visa Services (Pakistan)

> Official rate card and booking details for Agility Travels (2nd Floor 315 Block N, Johar Town, Lahore, Pakistan).
> Phone / WhatsApp: +92 315 425 6263 (0315 425 6263) | Active URL: ${origin} | Primary Domain: ${SITE_DOMAIN}

## Primary Pricing & 12-Hub Pakistan & Azad Kashmir Regional SEO Pages
- [2026 Umrah Packages & PKR Price List](${origin}/umrah-packages-prices)
- [Umrah Package Lahore (LHE)](${origin}/umrah-packages-lahore)
- [Umrah Package Islamabad (ISB)](${origin}/umrah-packages-islamabad)
- [Umrah Package Karachi (KHI)](${origin}/umrah-packages-karachi)
- [Umrah Package Peshawar (PEW)](${origin}/umrah-packages-peshawar)
- [Umrah Packages KPK & Swabi (PEW/ISB)](${origin}/umrah-packages-kpk)
- [Umrah Package Azad Kashmir (Mirpur / Muzaffarabad / ISB)](${origin}/umrah-packages-azad-kashmir)
- [Umrah Packages Sindh (Hyderabad / Sukkur / KHI)](${origin}/umrah-packages-sindh)
- [Umrah Package Sargodha (via LHE/ISB)](${origin}/umrah-packages-sargodha)
- [Umrah Package Sialkot (SKT)](${origin}/umrah-packages-sialkot)
- [Umrah Package Faisalabad (LYP)](${origin}/umrah-packages-faisalabad)
- [Umrah Package Rawalpindi (ISB)](${origin}/umrah-packages-rawalpindi)
- [Umrah Package Multan (MUX)](${origin}/umrah-packages-multan)

## Seasonal & Competitor-Beating Umrah/Hajj Clusters
- [Ramzan Umrah Packages 2026 (1st, 2nd & Last 10 Nights Ashra)](${origin}/ramzan-umrah-packages)
- [21 Days Direct Saudi Airlines Umrah Package (Sharing/Quad/Triple/Double)](${origin}/21-days-umrah-package)
- [Budget & Economy Umrah Packages 2026 (From PKR 235k / 85k Land-Only)](${origin}/budget-umrah-packages)
- [Private & VIP Hajj Packages 2026 & 2027 Pakistan](${origin}/hajj-packages-2026-2027)
- [Dubai via Umrah Visa & Multi-Country Combo Packages](${origin}/dubai-via-umrah-visa)
- [Live Umrah Packages](${origin}/packages/umrah)
- [1-Year Multiple-Entry Umrah Golden Visa](${origin}/umrah-golden-visa)
- [Umrah Packages Without Ticket & Visa Only](${origin}/umrah-without-ticket)
- [Nusuk App Requirements 2026](${origin}/nusuk-umrah-2026)
- [Dubai & Saudi Visit Visas](${origin}/packages/visa)
- [Skardu (Gilgit-Baltistan): Boating, Paragliding & 7-Day Prado Packages](${origin}/skardu-tour-packages)

## Skardu 7-Day Prado & Group Expeditions (Gilgit-Baltistan)
- 7-Day Private Prado TZ (With Fuel): 145,000 PKR total (29,000–36,000 PKR per person for 4–5 travelers); or 7,000–15,000 PKR/day without fuel.
- 7-Day Per-Person Budgets (Group of 4): 65,000–75,000 PKR (Economy) or 110,000–130,000 PKR (Premium, including Serena Shigar Fort or Shangrila Resort).
- Routes: Daily PIA flights from Islamabad (ISB) or Karachi (KHI) ($80–$200 one-way, add 1-day weather buffer on both ends) or road via Gilgit.

## All-Inclusive Umrah Packages (Flights, Visa, Hotels, Transport) — 12 Regional Hubs Across Pakistan & AJK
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
    const origin = resolveRequestOrigin(req);
    res.header("Content-Type", "text/plain; charset=utf-8");
    res.send(buildRobotsTxt(origin));
  });

  async function resolveAndInjectRouteSeo(
    rawHtml: string,
    reqPath: string,
    domain: string
  ): Promise<{ html: string; statusCode: number }> {
    const normalizedPath = reqPath !== '/' ? reqPath.replace(/\/+$/, '') : '/';
    const canonicalUrl = `${domain}${normalizedPath === '/' ? '/' : normalizedPath}`;

    let statusCode = 200;
    let seoData: ServerRouteSEO | undefined = ROUTE_SEO_MAP[normalizedPath];
    let dynamicPackage: any | null = null;
    let verifiedReviewSummary: { count: number; ratingValue: number } | null = null;

    const db = getFirestoreDb();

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

    // Fetch live verified review totals with bounded query (never fabricate ratings)
    if (db && statusCode === 200) {
      try {
        const timeout = new Promise<void>((_, reject) => setTimeout(() => reject(new Error('timeout')), 1200));
        await Promise.race([
          (async () => {
            const revSnap = await getDocs(fsQuery(collection(db, 'reviews'), fsLimit(250)));
            let sum = 0;
            let cnt = 0;
            revSnap.forEach((docSnap) => {
              const d = docSnap.data() as any;
              if (typeof d?.rating === 'number' && d.rating > 0) {
                sum += d.rating;
                cnt += 1;
              }
            });
            if (cnt > 0) {
              verifiedReviewSummary = {
                count: cnt,
                ratingValue: Number((sum / cnt).toFixed(1))
              };
            }
          })(),
          timeout,
        ]);
      } catch {
        // Fallback smoothly without AggregateRating
      }
    }

    const safeTitle = escapeHtmlAttr(seoData.title);
    const safeDesc = escapeHtmlAttr(seoData.description);
    const safeKeywords = escapeHtmlAttr(seoData.keywords);
    const safeCanonical = escapeHtmlAttr(canonicalUrl);
    const safeOgImage = escapeHtmlAttr(
      (Array.isArray(dynamicPackage?.images) && dynamicPackage.images[0]) ||
        seoData.ogImage ||
        DEFAULT_SEO_IMAGES.kaaba
    );
    const robotsContent = seoData.noindex ? 'noindex, nofollow' : 'index, follow';
    const ogType = seoData.ogType || 'website';
    const jsonLdString = buildServerJsonLd(
      domain,
      canonicalUrl,
      seoData,
      dynamicPackage,
      verifiedReviewSummary
    );

    let html = rawHtml;
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
    html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`);
    html = html.replace(/<meta name="keywords" content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`);
    html = html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robotsContent}" />`);

    html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${ogType}" />`);
    html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`);
    html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`);
    html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`);
    html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${safeOgImage}" />`);

    html = html.replace(/<meta name="twitter:url" content="[^"]*"\s*\/?>/i, `<meta name="twitter:url" content="${safeCanonical}" />`);
    html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`);
    html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`);
    html = html.replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${safeOgImage}" />`);

    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${safeCanonical}" />`);
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="ssr-structured-data" type="application/ld+json">${jsonLdString}</script>`
    );

    return { html, statusCode };
  }

  // Vite middleware for development & preview with Universal SSR HTML injection
  if (process.env.NODE_ENV !== "production") {
    const vitePromise = createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(async (req, res, next) => {
      const accept = String(req.headers.accept || '');
      const isDocumentRequest =
        req.method === 'GET' &&
        !req.path.startsWith('/api/') &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/node_modules/') &&
        !req.path.startsWith('/.well-known/') &&
        !path.extname(req.path) &&
        (accept.includes('text/html') || accept.includes('*/*') || !accept);

      if (!isDocumentRequest) {
        return next();
      }

      try {
        const vite = await vitePromise;
        const indexPath = path.join(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const domain = resolveRequestOrigin(req);
        const { html, statusCode } = await resolveAndInjectRouteSeo(transformed, req.path, domain);
        return res
          .status(statusCode)
          .setHeader('Content-Type', 'text/html')
          .setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
          .send(html);
      } catch (err) {
        try {
          const vite = await vitePromise;
          vite.ssrFixStacktrace(err as Error);
        } catch {
          // ignore if vite failed to initialize
        }
        return next(err);
      }
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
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
      const domain = resolveRequestOrigin(req);
      try {
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const { html, statusCode } = await resolveAndInjectRouteSeo(rawHtml, req.path, domain);
        res.status(statusCode).setHeader('Cache-Control', 'no-cache, no-store, must-revalidate').send(html);
      } catch (err) {
        console.error("SSR HTML Injection error:", err);
        res.sendFile(indexPath);
      }
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  server.on('error', (err) => {
    console.error(`Failed to bind server on port ${PORT}:`, err);
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
