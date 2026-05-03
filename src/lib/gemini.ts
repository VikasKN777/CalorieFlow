/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function estimateCalories(description: string): Promise<{ name: string; calories: number } | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Estimate the calories for: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "A short, descriptive name for the food or meal.",
            },
            calories: {
              type: Type.INTEGER,
              description: "The estimated number of calories.",
            },
          },
          required: ["name", "calories"],
        },
        systemInstruction: "You are a specialized calorie estimation assistant. Provide a realistic estimate for the described meal. If multiple items are listed, provide the total calories and a summary name.",
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("AI estimation failed:", error);
    return null;
  }
}
