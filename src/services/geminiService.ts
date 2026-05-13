import { GoogleGenAI, Type } from "@google/genai";
import { ClassificationResponse, UserCategory } from "../types.ts";

export async function extractRequirementsFromText(
  text: string,
  apiKey: string
): Promise<string[]> {
  if (!apiKey) {
    throw new Error("Gemini API key is required.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Extract distinct automotive engineering requirements from the following text. 
Return only a JSON array of strings, where each string is a single, concise requirement. 
If the input contains labels like [SYS-001], preserve them. 
Split unstructured paragraphs into individual atomic requirements.

Text to process:
${text}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini.");
    return JSON.parse(resultText) as string[];
  } catch (error) {
    console.error("Gemini extraction failed:", error);
    throw error;
  }
}

export async function classifyRequirements(
  requirements: string[],
  apiKey: string,
  categories: UserCategory[]
): Promise<ClassificationResponse> {
  if (!apiKey) {
    throw new Error("Gemini API key is required.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const categoryDefinitions = categories.map(cat => 
    `- ${cat.name}${cat.keywords.length > 0 ? ` (Keywords: ${cat.keywords.join(", ")})` : ""}`
  ).join("\n");

  const categoryNames = categories.map(c => c.name);

  const prompt = `Classify the following automotive requirements. 
For each requirement:
1. Provide a primary category and an optional secondary category.
2. Provide a confidence score (0-1).
3. Evaluate if the requirement is "unclear in construction" (e.g., ambiguous language, passive voice where active is needed, lack of "shall", "must", or measurable metrics).
4. If it is unclear, provide a brief description of the issue and a suggested alternative sentence construction.

A requirement can have up to two tags.

Categories allowed:
${categoryDefinitions}

Requirements:
${requirements.map((req, i) => `${i + 1}. ${req}`).join("\n")}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["results"],
          properties: {
            results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["requirement", "primaryCategory", "confidence"],
                properties: {
                  requirement: { type: Type.STRING },
                  primaryCategory: { 
                    type: Type.STRING,
                    enum: categoryNames
                  },
                  secondaryCategory: { 
                    type: Type.STRING,
                    enum: categoryNames
                  },
                  confidence: { type: Type.NUMBER },
                  isUnclear: { type: Type.BOOLEAN },
                  clarityIssue: { type: Type.STRING },
                  suggestion: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini.");
    
    return JSON.parse(text) as ClassificationResponse;
  } catch (error) {
    console.error("Gemini classification failed:", error);
    throw error;
  }
}
