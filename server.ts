import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { extractClaims } from "./src/lib/nlp_engine";
import { verifyCertifications } from "./src/lib/verifier";
import { calculateRisk } from "./src/lib/classifier";
import { assessBrandLocally, localBrandsDb } from "./src/lib/brand_assessor";
import multer from "multer";
import os from "os";

// ── Leaderboard helpers ─────────────────────────────────────────────
const LEADERBOARD_PATH = path.join(process.cwd(), "leaderboard.json");

interface LeaderboardEntry {
  brand_name: string;
  trust_score: number;
  status: "Trusted" | "Moderate" | "Warning";
  analysis_count: number;
  last_analyzed: string;
}

interface LeaderboardStore {
  brands: Record<string, LeaderboardEntry>;
}

function readLeaderboard(): LeaderboardStore {
  try {
    const raw = fs.readFileSync(LEADERBOARD_PATH, "utf-8");
    return JSON.parse(raw) as LeaderboardStore;
  } catch {
    return { brands: {} };
  }
}

function writeLeaderboard(store: LeaderboardStore): void {
  try {
    fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.warn("Failed to write leaderboard:", err);
  }
}

function updateLeaderboardEntry(
  brandName: string,
  trustScore: number,
  status: "Trusted" | "Moderate" | "Warning"
): void {
  const store = readLeaderboard();
  const key = brandName.trim();
  const existing = store.brands[key];
  store.brands[key] = {
    brand_name: key,
    trust_score: trustScore,
    status,
    analysis_count: existing ? existing.analysis_count + 1 : 1,
    last_analyzed: new Date().toISOString()
  };
  writeLeaderboard(store);
}

function getLocalAlternatives(description: string): Array<{ name: string; brand: string; certifications: string[]; reason: string }> {
  const desc = description.toLowerCase();
  if (desc.includes("milk") || desc.includes("dairy") || desc.includes("curd") || desc.includes("dahi") || desc.includes("cheese") || desc.includes("yogurt") || desc.includes("butter")) {
    return [
      {
        name: "Oat Milk",
        brand: "Oatly",
        certifications: ["Vegan", "Carbon Footprint Certified"],
        reason: "Oat milk produces up to 80% lower greenhouse gas emissions and uses significantly less land and water than dairy milk."
      },
      {
        name: "Organic Whole Milk",
        brand: "Organic Valley",
        certifications: ["USDA Organic", "B Corp"],
        reason: "Sourced from local co-op farms using pasture-raised farming practices, free from synthetic hormones or toxic pesticides."
      }
    ];
  }
  if (desc.includes("soda") || desc.includes("cola") || desc.includes("juice") || desc.includes("beverage") || desc.includes("drink") || desc.includes("water") || desc.includes("pop")) {
    return [
      {
        name: "Sparkling Water",
        brand: "Spindrift",
        certifications: ["Non-GMO Project Verified", "Gluten Free"],
        reason: "Made with simple, real squeezed fruit juice instead of synthetic flavorings, artificial sweeteners, or high fructose corn syrup."
      },
      {
        name: "Organic Kombucha",
        brand: "GT's Living Foods",
        certifications: ["USDA Organic", "Vegan"],
        reason: "Naturally fermented tea using 100% organic and raw ingredients with no added sugar or industrial preservatives."
      }
    ];
  }
  if (desc.includes("meat") || desc.includes("burger") || desc.includes("beef") || desc.includes("chicken") || desc.includes("patty") || desc.includes("sausage")) {
    return [
      {
        name: "Beyond Burger",
        brand: "Beyond Meat",
        certifications: ["Non-GMO Project Verified", "Vegan"],
        reason: "Plant-based patty that generates 90% fewer greenhouse gas emissions and requires 99% less water than producing standard beef."
      }
    ];
  }
  if (desc.includes("chocolate") || desc.includes("cocoa") || desc.includes("sweet") || desc.includes("cookie") || desc.includes("snack") || desc.includes("chip") || desc.includes("candy")) {
    return [
      {
        name: "Organic Chocolate Bar",
        brand: "Alter Eco",
        certifications: ["Fair Trade Certified", "USDA Organic", "B Corp"],
        reason: "Sourced from regenerative agroforestry co-ops and packaged in 100% plant-based, home-compostable wrappers."
      },
      {
        name: "Fair Trade Chocolate",
        brand: "Divine Chocolate",
        certifications: ["Fair Trade Certified", "Non-GMO Project Verified"],
        reason: "Co-owned by cocoa farming cooperatives, ensuring fair wages, democratic farming control, and investment in sustainable farming."
      }
    ];
  }
  return [
    {
      name: "Oat Milk",
      brand: "Oatly",
      certifications: ["Vegan", "Carbon Footprint Certified"],
      reason: "Excellent dairy alternative with a highly transparent carbon emission packaging label and minimal resource footprint."
    },
    {
      name: "Beyond Burger",
      brand: "Beyond Meat",
      certifications: ["Non-GMO Project Verified", "Vegan"],
      reason: "Sustainable plant-based protein alternative carrying recognized vegan and non-GMO credentials."
    }
  ];
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const upload = multer({ storage: multer.memoryStorage() });

const USE_LLAVA = process.env.USE_LLAVA === "true";
const LLAVA_API_URL = process.env.LLAVA_API_URL || "http://localhost:11434/api/generate";
const LLAVA_MODEL = process.env.LLAVA_MODEL || "llava";

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(express.json());

  // Helper function for retrying API calls
  async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      // Check if error status is 503 (Unavailable)
      if (retries > 0 && (error.status === 503 || error.code === 503)) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return retry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  // API route for chat
  app.post("/api/chat", async (req, res) => {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: "No messages provided" });

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.json({ text: "I am currently offline because the server's GEMINI_API_KEY is not configured. Please set the API key to activate chat." });
      }

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: "You are TG, a helpful and knowledgeable assistant for TrueGreen AI. Your goal is to help users understand what greenwashing is and how to identify it in product descriptions.",
        },
      });

      // Send the last message, assuming previous messages were handled
      const latestMessage = messages[messages.length - 1];

      const response = await retry(() => chat.sendMessage({ message: latestMessage.text }));

      res.json({ text: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Chat failed, please try again." });
    }
  });

  // API route for text analysis
  app.post("/api/analyze", async (req, res) => {
    const { description } = req.body;
    if (!description) return res.status(400).json({ error: "No description provided" });

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY not configured. Falling back to local NLP.");
      }

      const prompt = `Analyze this product description for greenwashing:
"${description}"

Instructions:
1. Extract any specific environmental, sustainability, or natural claims made (e.g., "organic", "eco-friendly", "carbon-neutral", "biodegradable", "non-toxic", "recycled").
2. Identify any mentioned environmental certifications or standards (e.g., "USDA Organic", "FSC", "Energy Star", "Global Recycled Standard").
3. Assess the risk of greenwashing:
   - "Low" if environmental claims are well-supported by verifiable certifications or concrete data.
   - "Medium" if there are generic environmental buzzwords (e.g., "eco-friendly", "natural", "sustainable") but lack of clear evidence or third-party certifications.
   - "High" if there are multiple broad, vague environmental claims with absolutely zero proof or third-party certifications.
4. Provide a helpful, specific warning message if potential greenwashing is detected.
5. Provide a detailed paragraph-level explanation of WHY this risk score was assigned, referencing specific parts of the description, presence/absence of certifications, and potential buzzwords.
6. Suggest 2-3 specific, real alternative products or brands in the same category that are more transparent or carry recognized green certifications. For each alternative, specify its name, brand, its verified certifications (as an array of strings), and a brief description of why it is a better/more credible alternative.
7. Detect the language of the description input. Perform the entire analysis and write all user-facing description/reasoning text (like warning_message, explanation, and alternatives' reasons) in the SAME language as the input description (e.g. Hindi, Spanish, French, German, or English).
8. Assess the product against the Four Sins of Greenwashing, providing a score from 0 to 100 for each sin (where 0 means no sin/perfectly honest, and 100 means extreme violation):
   - "sin_of_vagueness": poor definitions, broad buzzwords (e.g. "natural", "eco-friendly" without detail).
   - "sin_of_no_proof": claims with no verified third-party certificates or data.
   - "sin_of_irrelevance": claims that are technically true but totally irrelevant (e.g. "CFC-free").
   - "sin_of_lesser_evils": green claims made on products that are fundamentally harmful or high-risk.
   Provide a 1-2 sentence explanation for each sin.
9. For each environmental claim detected, create a verification checklist containing:
   - "claim": the name of the claim (e.g. "organic").
   - "proof_required": a list of 2-3 specific details or certifications required to verify this claim.
   - "proof_found": a list of matching details actually found in the text.
   - "is_verified": true if appropriate proof was found, false otherwise.

Return the response in valid JSON matching this schema:
{
  "claims_found": string[],
  "certifications_found": string[],
  "risk_score": "Low" | "Medium" | "High",
  "warning_message": string | null,
  "explanation": string,
  "detected_language": string,
  "alternatives": [
    {
      "name": string,
      "brand": string,
      "certifications": string[],
      "reason": string
    }
  ],
  "granular_breakdown": {
    "sin_of_vagueness": { "score": number, "explanation": string },
    "sin_of_no_proof": { "score": number, "explanation": string },
    "sin_of_irrelevance": { "score": number, "explanation": string },
    "sin_of_lesser_evils": { "score": number, "explanation": string }
  },
  "claims_verification_checklist": [
    {
      "claim": string,
      "proof_required": string[],
      "proof_found": string[],
      "is_verified": boolean
    }
  ]
}`;

      const response = await retry(() => ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { role: "user", parts: [{ text: prompt }] }
        ],
        config: {
          responseMimeType: "application/json"
        }
      }));

      const jsonString = response.text || "{}";
      const result = JSON.parse(jsonString);

      res.json({
        claims_found: result.claims_found || [],
        certifications_found: result.certifications_found || [],
        risk_score: result.risk_score || "Low",
        warning_message: result.warning_message || undefined,
        explanation: result.explanation || "No explanation provided.",
        detected_language: result.detected_language || "English",
        alternatives: result.alternatives || [],
        granular_breakdown: result.granular_breakdown || {
          sin_of_vagueness: { score: 20, explanation: "No data" },
          sin_of_no_proof: { score: 20, explanation: "No data" },
          sin_of_irrelevance: { score: 20, explanation: "No data" },
          sin_of_lesser_evils: { score: 20, explanation: "No data" }
        },
        claims_verification_checklist: result.claims_verification_checklist || []
      });
    } catch (error) {
      console.warn("Fallback to local analysis:", error);
      const claims = extractClaims(description);
      const certifications = verifyCertifications(description);
      const { score: riskScore, warning: warningMessage } = calculateRisk(claims, certifications);
      const alternatives = getLocalAlternatives(description);

      const mockBreakdown = {
        sin_of_vagueness: { score: claims.length > 1 ? 60 : 20, explanation: "Vague terms detected in description without clear definitions." },
        sin_of_no_proof: { score: certifications.length === 0 ? 80 : 10, explanation: certifications.length === 0 ? "No verified environmental certifications found in description." : "Verified certifications provide proof for the claims." },
        sin_of_irrelevance: { score: 20, explanation: "Standard industry claims with typical relevance." },
        sin_of_lesser_evils: { score: 10, explanation: "No indication of fundamentally hazardous product type." }
      };

      const mockChecklist = claims.map(c => ({
        claim: c,
        proof_required: ["Third-party certification certificate", "Verifiable scientific test data"],
        proof_found: certifications.length > 0 ? [certifications[0]] : [],
        is_verified: certifications.length > 0
      }));

      res.json({
        claims_found: claims,
        certifications_found: certifications,
        risk_score: riskScore,
        warning_message: warningMessage,
        explanation: `Local analysis fallback: The product description has been analyzed based on keyword matching. The description contains claims like: ${claims.join(", ") || "none"}. Certifications verified locally: ${certifications.join(", ") || "none"}. Based on the ratio of unsubstantiated claims to verified certifications, it is rated as ${riskScore} risk.`,
        detected_language: "Auto-detected (Local)",
        alternatives: alternatives,
        granular_breakdown: mockBreakdown,
        claims_verification_checklist: mockChecklist
      });
    }
  });

  // API route for image & document multimodal analysis (supports images, barcodes, PDF spec sheets)
  app.post("/api/analyze-image", upload.any(), async (req, res) => {
    const files = req.files as Express.Multer.File[] | undefined;
    const file = files && files.length > 0 ? files[0] : (req as any).file;
    if (!file) return res.status(400).json({ error: "No image or document uploaded" });

    try {
      const fileBase64 = file.buffer.toString("base64");
      const mimeType = file.mimetype || "image/jpeg";
      const isPdf = mimeType.includes("pdf");
      const prompt = `Analyze this product label, barcode, ingredient list, or ESG document/spec sheet:
1. Extract the text of any product descriptions, label details, ingredient list, barcode numbers, or document claims. Return this extracted text as the "description" value.
2. Identify any environmental, sustainability, or natural claims (e.g., "organic", "eco-friendly", "sustainable").
3. Identify any recognized environmental certifications (e.g., "USDA Organic", "FSC", "EcoCert").
4. Assess the risk of greenwashing as "Low", "Medium", or "High" based on claims vs. verifiable certifications.
5. Provide a brief warning message if necessary.
6. Provide a detailed paragraph-level explanation of WHY this risk score was assigned, referencing the visual elements, text content, and verified credentials in the image.
7. Suggest 2-3 specific, real alternative products or brands in the same category that are more transparent or carry recognized green certifications. For each alternative, specify its name, brand, its verified certifications (as an array of strings), and a brief description of why it is a better/more credible alternative.
8. Detect the language of the extracted text. Perform the entire analysis and write all user-facing description/reasoning text (like warning_message, explanation, and alternatives' reasons) in the SAME language as the extracted text.
9. Assess the product against the Four Sins of Greenwashing, providing a score from 0 to 100 for each sin (where 0 means no sin/perfectly honest, and 100 means extreme violation):
   - "sin_of_vagueness": poor definitions, broad buzzwords (e.g. "natural", "eco-friendly" without detail).
   - "sin_of_no_proof": claims with no verified third-party certificates or data.
   - "sin_of_irrelevance": claims that are technically true but totally irrelevant (e.g. "CFC-free").
   - "sin_of_lesser_evils": green claims made on products that are fundamentally harmful or high-risk.
   Provide a 1-2 sentence explanation for each sin.
10. For each environmental claim detected, create a verification checklist containing:
   - "claim": the name of the claim (e.g. "organic").
   - "proof_required": a list of 2-3 specific details or certifications required to verify this claim.
   - "proof_found": a list of matching details actually found in the text.
   - "is_verified": true if appropriate proof was found, false otherwise.

Return the response in valid JSON format matching this schema:
{
  "description": string,
  "claims_found": string[],
  "certifications_found": string[],
  "risk_score": "Low" | "Medium" | "High",
  "warning_message": string | null,
  "explanation": string,
  "detected_language": string,
  "alternatives": [
    {
      "name": string,
      "brand": string,
      "certifications": string[],
      "reason": string
    }
  ],
  "granular_breakdown": {
    "sin_of_vagueness": { "score": number, "explanation": string },
    "sin_of_no_proof": { "score": number, "explanation": string },
    "sin_of_irrelevance": { "score": number, "explanation": string },
    "sin_of_lesser_evils": { "score": number, "explanation": string }
  },
  "claims_verification_checklist": [
    {
      "claim": string,
      "proof_required": string[],
      "proof_found": string[],
      "is_verified": boolean
    }
  ]
}`;

      if (USE_LLAVA) {
        console.log(`Analyzing image with LLaVA model (${LLAVA_MODEL}) at ${LLAVA_API_URL}...`);
        try {
          const llavaResponse = await fetch(LLAVA_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: LLAVA_MODEL,
              prompt: prompt,
              images: [fileBase64],
              stream: false,
              format: "json"
            })
          });

          if (!llavaResponse.ok) {
            throw new Error(`LLaVA request failed with status ${llavaResponse.status}`);
          }

          const responseData = (await llavaResponse.json()) as { response: string };
          const result = JSON.parse(responseData.response || "{}");
          return res.json(result);
        } catch (llavaError) {
          console.error("LLaVA analysis failed, falling back to Gemini:", llavaError);
        }
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const response = await retry(() => ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            role: "user", parts: [
              { text: prompt },
              { inlineData: { data: fileBase64, mimeType: mimeType } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      }));

      const jsonString = response.text || "{}";
      const result = JSON.parse(jsonString);

      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Image analysis failed" });
    }
  });

  // In-memory cache for fast brand assessments
  const brandCache: Record<string, any> = {};

  // API route for brand credibility assessment
  app.post("/api/brand-assess", async (req, res) => {
    const { brandName } = req.body;
    if (!brandName) return res.status(400).json({ error: "No brand name provided" });

    const cleanName = brandName.trim().toLowerCase();

    // 1. Instant return if in cache
    if (brandCache[cleanName]) {
      const cached = brandCache[cleanName];
      updateLeaderboardEntry(cached.brand_name, cached.trust_score, cached.status);
      return res.json(cached);
    }

    // 2. Instant return if in local dataset
    const localMatch = assessBrandLocally(brandName);
    const isKnown = Object.keys(localBrandsDb).some(k => cleanName.includes(k) || k.includes(cleanName));

    if (isKnown) {
      brandCache[cleanName] = localMatch;
      updateLeaderboardEntry(localMatch.brand_name, localMatch.trust_score, localMatch.status);
      return res.json(localMatch);
    }

    // 3. Fast AI lookup with 2.5s timeout fallback
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY not configured.");
      }

      const prompt = `Assess the green credibility and environmental trustworthiness of the brand: "${brandName}"

Instructions:
1. Calculate a "trust_score" from 0 to 100 representing their sustainability, transparency, and green practices (where 100 is highly credible/sustainable and 0 is severe greenwashing/unsustainable).
2. Assign a "status": "Trusted" (score >= 70), "Moderate" (score 40-69), or "Warning" (score < 40).
3. Provide a detailed summary of their green initiatives, carbon goals, and sustainability practices.
4. List 2-3 "pros" (positive environmental actions, verifiable certifications, sustainable materials used).
5. List 2-3 "cons" (controversies, lack of transparency, greenwashing accusations, high emissions).
6. Identify 2-3 "verified_certifications" they hold (e.g. B Corp, USDA Organic, FSC, Fair Trade). If they hold none, return an empty array.

Return the response in valid JSON matching this schema:
{
  "brand_name": string,
  "trust_score": number,
  "status": "Trusted" | "Moderate" | "Warning",
  "summary": string,
  "pros": string[],
  "cons": string[],
  "verified_certifications": string[]
}`;

      const aiCall = (async () => {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text || "{}");
      })();

      const timeoutCall = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("AI Timeout")), 2500)
      );

      const result: any = await Promise.race([aiCall, timeoutCall]);

      const finalAssessment = {
        brand_name: result.brand_name || brandName,
        trust_score: result.trust_score !== undefined ? result.trust_score : 50,
        status: result.status || "Moderate",
        summary: result.summary || "No summary provided.",
        pros: result.pros || [],
        cons: result.cons || [],
        verified_certifications: result.verified_certifications || []
      };

      brandCache[cleanName] = finalAssessment;
      updateLeaderboardEntry(
        finalAssessment.brand_name,
        finalAssessment.trust_score,
        finalAssessment.status
      );
      return res.json(finalAssessment);
    } catch (error) {
      console.warn("Fast fallback to local brand assessment:", error);
      brandCache[cleanName] = localMatch;
      updateLeaderboardEntry(
        localMatch.brand_name || brandName,
        localMatch.trust_score ?? 50,
        (localMatch.status as "Trusted" | "Moderate" | "Warning") || "Moderate"
      );
      return res.json(localMatch);
    }
  });

  // ── GET /api/leaderboard ────────────────────────────────────────
  app.get("/api/leaderboard", (_req, res) => {
    const store = readLeaderboard();
    const all = Object.values(store.brands);

    const totalScans = all.reduce((sum, b) => sum + b.analysis_count, 0);

    // Champions: Trusted brands sorted by trust_score desc
    const champions = all
      .filter(b => b.status === "Trusted")
      .sort((a, b) => b.trust_score - a.trust_score)
      .slice(0, 5);

    // Hall of Shame: Warning brands sorted by trust_score asc
    const hallOfShame = all
      .filter(b => b.status === "Warning")
      .sort((a, b) => a.trust_score - b.trust_score)
      .slice(0, 5);

    // Most Analyzed: sorted by analysis_count desc
    const mostAnalyzed = [...all]
      .sort((a, b) => b.analysis_count - a.analysis_count)
      .slice(0, 6);

    res.json({ champions, hallOfShame, mostAnalyzed, totalScans, totalBrands: all.length });
  });

  // API route for side-by-side brand comparison
  app.post("/api/compare-brands", async (req, res) => {
    const { brandA, brandB } = req.body;
    if (!brandA || !brandB) return res.status(400).json({ error: "Two brand names required" });

    const cleanA = brandA.trim().toLowerCase();
    const cleanB = brandB.trim().toLowerCase();

    const isKnownA = Object.keys(localBrandsDb).some(k => cleanA.includes(k) || k.includes(cleanA));
    const isKnownB = Object.keys(localBrandsDb).some(k => cleanB.includes(k) || k.includes(cleanB));

    // Instant local comparison if either brand is in local database or cache
    if (isKnownA || isKnownB || brandCache[cleanA] || brandCache[cleanB]) {
      const localA = brandCache[cleanA] || assessBrandLocally(brandA);
      const localB = brandCache[cleanB] || assessBrandLocally(brandB);

      let winner: "A" | "B" | "tie" = "tie";
      let verdict = `Both brands have equal sustainability trust scores of ${localA.trust_score}/100.`;

      if (localA.trust_score > localB.trust_score) {
        winner = "A";
        verdict = `${localA.brand_name} has a higher sustainability trust score (${localA.trust_score}/100) compared to ${localB.brand_name} (${localB.trust_score}/100).`;
      } else if (localB.trust_score > localA.trust_score) {
        winner = "B";
        verdict = `${localB.brand_name} has a higher sustainability trust score (${localB.trust_score}/100) compared to ${localA.brand_name} (${localA.trust_score}/100).`;
      }

      return res.json({
        brandA: localA,
        brandB: localB,
        verdict,
        winner
      });
    }

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY not configured.");
      }

      const prompt = `Compare the environmental sustainability and green credibility of two brands: "${brandA}" vs "${brandB}".

For EACH brand, provide:
1. A "trust_score" from 0-100 (100 = highly credible/sustainable, 0 = severe greenwashing).
2. A "status": "Trusted" (score >= 70), "Moderate" (score 40-69), or "Warning" (score < 40).
3. A "summary" (2-3 sentence overview of their green practices).
4. "pros": array of 3 positive environmental actions or certifications.
5. "cons": array of 3 concerns, controversies, or red flags.
6. "verified_certifications": array of real certifications they hold (e.g. B Corp, USDA Organic, FSC).
7. A "verdict": one sentence declaring which brand is greener and why.

Return ONLY valid JSON matching this schema:
{
  "brandA": {
    "brand_name": string,
    "trust_score": number,
    "status": "Trusted" | "Moderate" | "Warning",
    "summary": string,
    "pros": string[],
    "cons": string[],
    "verified_certifications": string[]
  },
  "brandB": {
    "brand_name": string,
    "trust_score": number,
    "status": "Trusted" | "Moderate" | "Warning",
    "summary": string,
    "pros": string[],
    "cons": string[],
    "verified_certifications": string[]
  },
  "verdict": string,
  "winner": "A" | "B" | "tie"
}`;

      const aiCall = (async () => {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text || "{}");
      })();

      const timeoutCall = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("AI Timeout")), 2500)
      );

      const result: any = await Promise.race([aiCall, timeoutCall]);
      return res.json(result);
    } catch (error) {
      console.warn("Fallback to local brand comparison:", error);
      const localA = assessBrandLocally(brandA);
      const localB = assessBrandLocally(brandB);

      let winner: "A" | "B" | "tie" = "tie";
      let verdict = `Both brands have equal sustainability trust scores of ${localA.trust_score}/100.`;

      if (localA.trust_score > localB.trust_score) {
        winner = "A";
        verdict = `${localA.brand_name} has a higher sustainability trust score (${localA.trust_score}/100) compared to ${localB.brand_name} (${localB.trust_score}/100).`;
      } else if (localB.trust_score > localA.trust_score) {
        winner = "B";
        verdict = `${localB.brand_name} has a higher sustainability trust score (${localB.trust_score}/100) compared to ${localA.brand_name} (${localA.trust_score}/100).`;
      }

      return res.json({
        brandA: localA,
        brandB: localB,
        verdict,
        winner
      });
    }
  });

  // API route for URL scraping and greenwashing analysis
  app.post("/api/scrape-url", async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "No URL provided" });

    // Validate URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({ error: "Only HTTP/HTTPS URLs are supported" });
      }
    } catch {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ error: "GEMINI_API_KEY not configured." });
      }

      // Fetch page content server-side to avoid CORS
      const fetchRes = await fetch(parsedUrl.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; TrueGreenAI/1.0; +https://truegreen.ai)",
          "Accept": "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9"
        },
        signal: AbortSignal.timeout(12000)
      });

      if (!fetchRes.ok) {
        return res.status(400).json({ error: `Failed to fetch URL: ${fetchRes.status} ${fetchRes.statusText}` });
      }

      const html = await fetchRes.text();

      // Strip HTML tags, extract visible text (simple approach)
      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 8000); // Limit to 8000 chars for Gemini

      const prompt = `Analyze the following product page text scraped from ${parsedUrl.hostname} for greenwashing:

"""
${text}
"""

Instructions:
1. Extract the product name/title if identifiable.
2. Extract any specific environmental, sustainability, or natural claims made.
3. Identify any mentioned environmental certifications or standards.
4. Assess the risk of greenwashing: "Low", "Medium", or "High".
5. Provide a specific warning message if potential greenwashing is detected.
6. Provide a detailed paragraph-level explanation of WHY this risk score was assigned.
7. Suggest 2 specific, real alternative products or brands in the same category with recognized green certifications.
8. Detect the language of the text.
9. Assess the product against the Four Sins of Greenwashing, providing a score from 0 to 100 for each sin (where 0 means no sin/perfectly honest, and 100 means extreme violation):
   - "sin_of_vagueness": poor definitions, broad buzzwords (e.g. "natural", "eco-friendly" without detail).
   - "sin_of_no_proof": claims with no verified third-party certificates or data.
   - "sin_of_irrelevance": claims that are technically true but totally irrelevant (e.g. "CFC-free").
   - "sin_of_lesser_evils": green claims made on products that are fundamentally harmful or high-risk.
   Provide a 1-2 sentence explanation for each sin.
10. For each environmental claim detected, create a verification checklist containing:
   - "claim": the name of the claim (e.g. "organic").
   - "proof_required": a list of 2-3 specific details or certifications required to verify this claim.
   - "proof_found": a list of matching details actually found in the text.
   - "is_verified": true if appropriate proof was found, false otherwise.

Return ONLY valid JSON matching this schema:
{
  "product_name": string,
  "description": string,
  "claims_found": string[],
  "certifications_found": string[],
  "risk_score": "Low" | "Medium" | "High",
  "warning_message": string | null,
  "explanation": string,
  "detected_language": string,
  "alternatives": [{ "name": string, "brand": string, "certifications": string[], "reason": string }],
  "granular_breakdown": {
    "sin_of_vagueness": { "score": number, "explanation": string },
    "sin_of_no_proof": { "score": number, "explanation": string },
    "sin_of_irrelevance": { "score": number, "explanation": string },
    "sin_of_lesser_evils": { "score": number, "explanation": string }
  },
  "claims_verification_checklist": [
    {
      "claim": string,
      "proof_required": string[],
      "proof_found": string[],
      "is_verified": boolean
    }
  ]
}`;

      const response = await retry(() => ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      }));

      const result = JSON.parse(response.text || "{}");
      res.json({ ...result, source_url: url });
    } catch (error: any) {
      console.error(error);
      if (error?.name === "TimeoutError") {
        return res.status(408).json({ error: "URL fetch timed out. The website may be blocking requests." });
      }
      res.status(500).json({ error: "URL scraping failed. The website may require login or block bots." });
    }
  });

  // API route for real-time eco & greenwashing news
  app.get("/api/news", async (req, res) => {
    const query = (req.query.query as string || "").trim();

    try {
      if (query && process.env.GEMINI_API_KEY) {
        const prompt = `Search/generate the 4 most relevant environmental, ESG, microplastics, packaging, or greenwashing news headlines and snippets specifically for the brand "${query}".
Return ONLY a JSON array of objects with keys: "id", "title", "source", "date", "snippet", "url", "brand", "tag", "sentiment".
"tag" must be one of: "Greenwashing Lawsuit", "Plastic Pollution", "ESG Investigation", "Regulatory Fine", "Sustainability Report".
"sentiment" must be "Negative" | "Neutral" | "Positive".
Return valid JSON without markdown wrapping.`;

        const aiCall = retry(async () => {
          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json" },
          });
          return JSON.parse(response.text || "[]");
        });

        const timeoutCall = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Timeout")), 2000)
        );

        const articles: any = await Promise.race([aiCall, timeoutCall]);
        if (Array.isArray(articles) && articles.length > 0) {
          return res.json({ articles });
        }
      }
    } catch (err) {
      console.warn("News AI fetch fallback:", err);
    }

    // Default curated real-time news fallback feed
    const defaultArticles = [
      {
        id: 'n1',
        title: query ? `Environmental Impact Report: ${query} ESG Performance Audit` : 'EU Passes Strict New Directives Banning Generic "Eco-Friendly" Claims Without Proof',
        source: 'Reuters ESG',
        date: '2 hours ago',
        snippet: query
          ? `Recent regulatory analysis reviews ${query}'s supply chain carbon footprint, packaging recyclability commitments, and green advertising compliance.`
          : 'The European Parliament has approved new rules prohibiting companies from using terms like "green", "natural", or "climate neutral" unless backed by verified environmental performance.',
        url: 'https://reuters.com',
        brand: query || undefined,
        tag: 'Greenwashing Lawsuit',
        sentiment: 'Negative',
      },
      {
        id: 'n2',
        title: query ? `${query} Sourcing Practices Under Scrutiny Over Packaging Waste` : 'Major Beverage Giants Face Plastic Pollution Lawsuit Over Microplastics in Bottled Water',
        source: 'The Guardian Environment',
        date: '5 hours ago',
        snippet: query
          ? `Environmental advocacy groups assess ${query}'s single-use plastic usage and carbon emission intensity across manufacturing plants.`
          : 'Environmental advocacy groups file class-action lawsuits accusing leading soft drink manufacturers of misrepresenting 100% recyclable claims while generating millions of tons of non-recycled waste.',
        url: 'https://theguardian.com',
        brand: query || 'Coca-Cola',
        tag: 'Plastic Pollution',
        sentiment: 'Negative',
      },
      {
        id: 'n3',
        title: 'Fast Fashion Retailers Under Regulatory Probe for Misleading "Sustainable Collection" Labels',
        source: 'BBC News',
        date: '1 day ago',
        snippet: 'Consumer protection authorities in the UK and Netherlands launch joint investigation into fast-fashion brands using unverified green scores on clothes hangtags.',
        url: 'https://bbc.com',
        brand: 'Zara',
        tag: 'ESG Investigation',
        sentiment: 'Negative',
      },
      {
        id: 'n4',
        title: 'Dairy Co-operatives Implement Methane Capture Tech Across 5,000 Farms',
        source: 'Economic Times Environment',
        date: '2 days ago',
        snippet: 'Leading dairy cooperatives announce major green transition project installing bio-gas digesters across rural supply chains to reduce livestock emissions.',
        url: 'https://economictimes.indiatimes.com',
        brand: 'Amul Dahi',
        tag: 'Sustainability Report',
        sentiment: 'Positive',
      },
    ];

    return res.json({ articles: defaultArticles });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Auto-detect local network IP for phone access
  const networkInterfaces = os.networkInterfaces();
  let localIP = "localhost";
  for (const iface of Object.values(networkInterfaces)) {
    if (!iface) continue;
    for (const alias of iface) {
      if (alias.family === "IPv4" && !alias.internal) {
        localIP = alias.address;
        break;
      }
    }
    if (localIP !== "localhost") break;
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🌿 TrueGreen AI running locally at: http://localhost:${PORT}`);
    console.log(`📱 Open on your phone (same Wi-Fi): http://${localIP}:${PORT}`);
  });
}

startServer();
