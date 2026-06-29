import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { extractClaims } from "./src/lib/nlp_engine";
import { verifyCertifications } from "./src/lib/verifier";
import { calculateRisk } from "./src/lib/classifier";
import { assessBrandLocally } from "./src/lib/brand_assessor";
import multer from "multer";

function getLocalAlternatives(description: string): Array<{ name: string; brand: string; certifications: string[]; reason: string }> {
  const desc = description.toLowerCase();
  if (desc.includes("shampoo") || desc.includes("soap") || desc.includes("conditioner") || desc.includes("body wash") || desc.includes("haircare")) {
    return [
      {
        name: "Shampoo Bar",
        brand: "Ethique",
        certifications: ["B Corp", "Cruelty-Free", "Climate Neutral"],
        reason: "Plastic-free packaging, biodegradable ingredients, and certified B Corp status."
      },
      {
        name: "Refillable Body Wash",
        brand: "Plaine Products",
        certifications: ["B Corp", "Vegan Certified", "Leaping Bunny"],
        reason: "Aluminum bottles are returned, washed, and refilled, creating a circular loop."
      }
    ];
  }
  if (desc.includes("cleaning") || desc.includes("detergent") || desc.includes("dish") || desc.includes("laundry") || desc.includes("household")) {
    return [
      {
        name: "Laundry Detergent Sheets",
        brand: "Earth Breeze",
        certifications: ["Vegan", "Cruelty-Free", "1% for the Planet Member"],
        reason: "Zero plastic packaging, lightweight sheets reduce shipping carbon emissions."
      },
      {
        name: "Dish Soap Bar",
        brand: "No Tox Life",
        certifications: ["Vegan", "Cruelty-Free", "Palm Oil Free"],
        reason: "Solid block replaces plastic bottles, formulated with biodegradable vegan ingredients."
      }
    ];
  }
  if (desc.includes("shirt") || desc.includes("clothing") || desc.includes("jacket") || desc.includes("pant") || desc.includes("wear") || desc.includes("fabric") || desc.includes("cotton") || desc.includes("shoe")) {
    return [
      {
        name: "Organic Cotton Tee",
        brand: "Patagonia",
        certifications: ["B Corp", "Fair Trade Certified", "1% for the Planet"],
        reason: "100% organic cotton, repairable under Patagonia's Ironclad Guarantee."
      },
      {
        name: "Tree Runners",
        brand: "Allbirds",
        certifications: ["B Corp", "FSC Certified Materials"],
        reason: "Made from FSC-certified eucalyptus tree fiber and recycled plastic laces."
      }
    ];
  }
  if (desc.includes("bottle") || desc.includes("cup") || desc.includes("mug") || desc.includes("flask") || desc.includes("straw")) {
    return [
      {
        name: "Classic Insulated Bottle",
        brand: "Klean Kanteen",
        certifications: ["B Corp", "Climate Neutral", "1% for the Planet"],
        reason: "Made from 90% recycled food-grade stainless steel with highly durable chip-resistant finish."
      }
    ];
  }
  return [
    {
      name: "Pure-Castile Liquid Soap",
      brand: "Dr. Bronner's",
      certifications: ["Fair for Life", "USDA Organic", "Leaping Bunny"],
      reason: "All-natural, biodegradable, organic ingredients in 100% PCR recycled bottles."
    },
    {
      name: "Dish Liquid",
      brand: "Seventh Generation",
      certifications: ["B Corp", "USDA Certified Biobased 95%"],
      reason: "95% biobased, biodegradable formula in recycled packaging."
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
        alternatives: result.alternatives || []
      });
    } catch (error) {
      console.warn("Fallback to local analysis:", error);
      const claims = extractClaims(description);
      const certifications = verifyCertifications(description);
      const { score: riskScore, warning: warningMessage } = calculateRisk(claims, certifications);
      const alternatives = getLocalAlternatives(description);

      res.json({
        claims_found: claims,
        certifications_found: certifications,
        risk_score: riskScore,
        warning_message: warningMessage,
        explanation: `Local analysis fallback: The product description has been analyzed based on keyword matching. The description contains claims like: ${claims.join(", ") || "none"}. Certifications verified locally: ${certifications.join(", ") || "none"}. Based on the ratio of unsubstantiated claims to verified certifications, it is rated as ${riskScore} risk.`,
        detected_language: "Auto-detected (Local)",
        alternatives: alternatives
      });
    }
  });

  // API route for image analysis
  app.post("/api/analyze-image", upload.single("image"), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }
      const imageBase64 = req.file.buffer.toString("base64");
      const prompt = `Analyze this product label image:
1. Extract the text of any product descriptions, label details, ingredient list, or other text visible in the image. Return this extracted text as the "description" value.
2. Identify any environmental, sustainability, or natural claims (e.g., "organic", "eco-friendly", "sustainable").
3. Identify any recognized environmental certifications (e.g., "USDA Organic", "FSC", "EcoCert").
4. Assess the risk of greenwashing as "Low", "Medium", or "High" based on claims vs. verifiable certifications.
5. Provide a brief warning message if necessary.
6. Provide a detailed paragraph-level explanation of WHY this risk score was assigned, referencing the visual elements, text content, and verified credentials in the image.
7. Suggest 2-3 specific, real alternative products or brands in the same category that are more transparent or carry recognized green certifications. For each alternative, specify its name, brand, its verified certifications (as an array of strings), and a brief description of why it is a better/more credible alternative.
8. Detect the language of the extracted text. Perform the entire analysis and write all user-facing description/reasoning text (like warning_message, explanation, and alternatives' reasons) in the SAME language as the extracted text.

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
  ]
}`;

      const response = await retry(() => ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            role: "user", parts: [
              { text: prompt },
              { inlineData: { data: imageBase64, mimeType: req.file.mimetype } }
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

  // API route for brand credibility assessment
  app.post("/api/brand-assess", async (req, res) => {
    const { brandName } = req.body;
    if (!brandName) return res.status(400).json({ error: "No brand name provided" });

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY not configured. Falling back to local assessment.");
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
        brand_name: result.brand_name || brandName,
        trust_score: result.trust_score !== undefined ? result.trust_score : 50,
        status: result.status || "Moderate",
        summary: result.summary || "No summary provided.",
        pros: result.pros || [],
        cons: result.cons || [],
        verified_certifications: result.verified_certifications || []
      });
    } catch (error) {
      console.warn("Fallback to local brand assessment:", error);
      const assessment = assessBrandLocally(brandName);
      res.json(assessment);
    }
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
