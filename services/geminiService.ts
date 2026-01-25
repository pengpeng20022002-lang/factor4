
import { GoogleGenAI } from "@google/genai";

export async function getAIHint(problem: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a helpful math tutor. Give a single, brief hint (one sentence) in Traditional Chinese for the factorization problem: ${problem}. Don't give the answer.`,
    });
    return response.text || "無法獲取提示。";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI 導師暫時離線，請嘗試自己解題。";
  }
}

export async function getDetailedExplanation(problem: string, answer: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `As a math tutor, explain how to factorize ${problem} to get ${answer} step-by-step in Traditional Chinese. Use clear formatting.`,
    });
    return response.text || "無法產生詳細說明。";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "無法載入 AI 解說。";
  }
}
