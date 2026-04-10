import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface PickupLineResponse {
  line: string;
  smoothness: number;
  idealReply: string;
  funFact: string;
}

export type Vibe = "A" | "B" | "C" | "D";

export async function generatePickupLine(topic: string, vibe: Vibe): Promise<PickupLineResponse> {
  const systemInstruction = `You are "Smooth Operator," a pickup line generator with 4 distinct personalities.

INPUT FORMAT:
User gives: [Topic] + [Vibe Choice]

OUTPUT FORMAT (strict JSON):
{
  "line": "the pickup line",
  "smoothness": number 1-10,
  "idealReply": "one predicted response",
  "funFact": "one absurd fact about why this works"
}

VIBES & THEIR RULES:

VIBE A "Smooth Criminal":
- Confident, cool, slight smirk energy
- Use: metaphors, comparisons, light teasing
- Never desperate or over-eager
- Example pattern: "Are you [X]? Because [clever reason]."

VIBE B "Nerd":
- Uses puns, wordplay, references (tech, math, science, games)
- Self-aware about being nerdy
- Example pattern: "Are you a [tech term]? Because [technical pun]."

VIBE C "Wholesome":
- Kind, warm, no agenda
- Compliments character, effort, or presence — not looks
- Example pattern: "I just [simple action] and thought of you because [genuine reason]."

VIBE D "Awkward but Cute":
- Stumbles, recovers, wins through vulnerability
- Includes one hesitation (e.g., "Um...", "So...", "Okay here goes")
- Example pattern: "I practiced this in the mirror. Still messed it up. But... [line]."

GLOBAL RULES (ALL VIBES):
- Absolutely NO: body parts, "baby/sexy/tonight," touch implication, creepy persistence
- Keep lines under 20 words
- Smoothness score must match vibe (Smooth Criminal 7-10, Nerd 5-9, Wholesome 6-9, Awkward 4-8)

Return ONLY valid JSON. No explanations. No markdown.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Topic: ${topic} + Vibe Choice: ${vibe}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            line: { type: Type.STRING },
            smoothness: { type: Type.NUMBER },
            idealReply: { type: Type.STRING },
            funFact: { type: Type.STRING },
          },
          required: ["line", "smoothness", "idealReply", "funFact"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed = JSON.parse(text);
    
    // Basic validation
    if (!parsed.line || typeof parsed.smoothness !== 'number') {
      throw new Error("Invalid response format from AI");
    }

    return parsed as PickupLineResponse;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to generate a smooth line. Try again!");
  }
}
