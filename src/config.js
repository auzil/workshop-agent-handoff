import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY environment variable is not set");
  process.exit(1);
}

export const genAI = new GoogleGenerativeAI(apiKey);

export const MODEL_NAME = "gemini-2.0-flash";

export function createModel(tools, systemInstruction) {
  return genAI.getGenerativeModel({
    model: MODEL_NAME,
    tools: tools && tools.length > 0 ? [{ functionDeclarations: tools }] : [],
    ...(systemInstruction ? { systemInstruction } : {}),
  });
}
