
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Uses Gemini 2.5 Flash Image to edit an image based on a text prompt.
 */
export async function editProductImage(base64Image: string, prompt: string, mimeType: string = 'image/png'): Promise<string | null> {
  const ai = getAI();
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `You are an expert product image editor. Please edit the provided image based on this request: "${prompt}". Return only the modified image.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image editing failed:", error);
    throw error;
  }
}

/**
 * Uses Gemini 3 Pro with deep thinking for complex business queries.
 */
export async function askBusinessAssistant(prompt: string): Promise<string> {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      },
    });
    return response.text || "I'm sorry, I couldn't generate a strategy for that.";
  } catch (error) {
    console.error("Business assistant failed:", error);
    throw error;
  }
}
