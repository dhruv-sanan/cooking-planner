import "server-only";
import { GoogleGenAI } from "@google/genai";

/**
 * Constructed once at module scope — stateless config object, safe to hoist.
 * Never import this file from a Client Component.
 */
export const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
