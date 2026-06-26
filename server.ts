import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { extractClaims } from "./src/lib/nlp_engine";
import { verifyCertifications } from "./src/lib/verifier";
import { calculateRisk } from "./src/lib/classifier";
import multer from "multer";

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
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: "You are GC, a helpful and knowledgeable assistant for the Greenwashing Checker. Your goal is to help users understand what greenwashing is and how to identify it in product descriptions.",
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

    const claims = extractClaims(description);
    const certifications = verifyCertifications(description);
    const { score: riskScore, warning: warningMessage } = calculateRisk(claims, certifications);

    res.json({
      claims_found: claims,
      certifications_found: certifications,
      risk_score: riskScore,
      warning_message: warningMessage
    });
  });

  // API route for image analysis
  app.post("/api/analyze-image", upload.single("image"), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });

    try {
      const imageBase64 = req.file.buffer.toString("base64");
      const prompt = `Analyze this product label image for greenwashing.
1. Extract any environmental, sustainability, or natural claims (e.g., "organic", "eco-friendly", "sustainable").
2. Identify any recognized environmental certifications (e.g., "USDA Organic", "FSC", "EcoCert").
3. Assess the risk of greenwashing as "Low", "Medium", or "High" based on the presence of claims vs. verifiable certifications.
4. Provide a brief warning message if necessary.

Return the response in valid JSON format:
{
  "claims_found": string[],
  "certifications_found": string[],
  "risk_score": "Low" | "Medium" | "High",
  "warning_message": string | null
}`;

      const response = await retry(() => ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
            { role: "user", parts: [
              { text: prompt },
              { inlineData: { data: imageBase64, mimeType: req.file.mimetype } }
            ] }
        ],
      }));

      const jsonString = response.text?.replace(/```json/g, "").replace(/```/g, "") || "{}";
      const result = JSON.parse(jsonString);

      res.json({
        ...result,
        description: "Image analyzed directly by AI."
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Image analysis failed" });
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
