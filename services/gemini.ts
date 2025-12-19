
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { ColoringStyle } from "../types";

const PRIMARY_MODEL = 'gemini-3-flash-preview';
const FALLBACK_MODEL = 'gemini-flash-lite-latest';

export const generateArtwork = async (prompt: string, style: ColoringStyle): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let styleInstruction = "";
  switch (style) {
    case ColoringStyle.MANDALA:
      styleInstruction = "Intricate, symmetrical mandala coloring page, black and white line art, professional vector style, stress relief pattern.";
      break;
    case ColoringStyle.PSYCHEDELIC:
      styleInstruction = "Trippy psychedelic coloring page, surreal optical illusions, flowing lines, black and white line art, intricate patterns.";
      break;
    case ColoringStyle.MYTHICAL:
      styleInstruction = "Detailed mythical creature coloring page, fantasy theme, elegant line art, black and white, professional illustration.";
      break;
    case ColoringStyle.NATURE:
      styleInstruction = "Detailed botanical and wildlife coloring page, nature scenes, black and white line art, high detail.";
      break;
  }

  const enhancedPrompt = `${styleInstruction} The subject is: ${prompt}. Pure black and white, white background, no shading, clean thick lines for coloring.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: enhancedPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating artwork:", error);
    throw error;
  }
};

/**
 * Encapsulates chat logic with model fallback capabilities
 */
export class MindfulnessSession {
  private history: { role: 'user' | 'model', parts: [{ text: string }] }[] = [];
  private currentModel: string = PRIMARY_MODEL;
  private systemInstruction = "You are a Zen Mindfulness Guide. Your role is to help users relax, find focus through various coloring styles, and answer questions about meditation and stress relief. Keep your tone calm and poetic.";

  async sendMessage(message: string): Promise<{ text: string, isFallback: boolean }> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Attempt with current model (defaults to Primary)
    try {
      const response = await this.executeTurn(ai, this.currentModel, message);
      return { text: response, isFallback: this.currentModel === FALLBACK_MODEL };
    } catch (error: any) {
      // If we hit a rate limit (429) or other recoverable error on Primary, try Fallback
      if (this.currentModel === PRIMARY_MODEL) {
        console.warn("Primary Zen channel saturated. Switching to stable frequency...");
        this.currentModel = FALLBACK_MODEL;
        try {
          const response = await this.executeTurn(ai, this.currentModel, message);
          return { text: response, isFallback: true };
        } catch (fallbackError) {
          throw fallbackError;
        }
      }
      throw error;
    }
  }

  private async executeTurn(ai: any, modelName: string, message: string): Promise<string> {
    const chat = ai.chats.create({
      model: modelName,
      config: {
        systemInstruction: this.systemInstruction,
      },
      // Seed history for the current model
      history: this.history
    });

    const result = await chat.sendMessage({ message });
    const responseText = result.text || "Peace is found in silence.";
    
    // Update local history to keep both models in sync if we switch
    this.history.push({ role: 'user', parts: [{ text: message }] });
    this.history.push({ role: 'model', parts: [{ text: responseText }] });
    
    return responseText;
  }

  getModelTier() {
    return this.currentModel === PRIMARY_MODEL ? 'vibrant' : 'stable';
  }
}

export const startMindfulnessSession = () => new MindfulnessSession();
