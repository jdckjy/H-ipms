
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

export class GeminiService {
  // Guidelines: Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  async chat(message: string): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        }
      });
      return response.text || "응답을 생성할 수 없습니다.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "AI 서비스 통신 중 오류가 발생했습니다.";
    }
  }

  async generateMarketingCopy(target: string): Promise<string> {
    const prompt = `Generate a compelling marketing email subject line and body for a high-value corporate client (Target: ${target}) to invite them to lease space in our new Medical Service Center. Focus on the 2026 goal of reaching 90% occupancy and providing world-class medical infrastructure. Respond in Korean.`;
    return this.chat(prompt);
  }

  async analyzeRisk(taskTitle: string, progress: number): Promise<string> {
    const prompt = `Analyze the delay risk for a project titled "${taskTitle}" currently at ${progress}% progress. Suggest 3 mitigation steps based on the S.A.V.E. strategy. Respond in Korean.`;
    return this.chat(prompt);
  }
}

export const geminiService = new GeminiService();
