import OpenAI from "openai";

// Created lazily so a missing key only disables the AI features instead of crashing the whole server at startup.
let client: OpenAI | null = null;
export function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");
  return (client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY }));
}
export const MODEL = process.env.OPENAI_MODEL || "gpt-4o";

export type ImageMime = "image/jpeg" | "image/png" | "image/webp";

/**
 * Identify an image from its first bytes (base64 input). We trust the bytes, not the label the
 * browser attached, so a PNG is never sent to OpenAI as a JPEG. Returns null if unsupported.
 */
export function detectImageMime(base64: string): ImageMime | null {
  const head = Buffer.from(base64.slice(0, 24), "base64"); // 24 chars decode to 18 bytes
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head.length >= 8 && head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (head.length >= 12 && head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

// Analyze climbing route image using OpenAI Vision API
export async function generateClimbingAnswer(question: string): Promise<string> {
  try {
    const response = await getClient().chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `You are an expert climbing coach and instructor with years of experience in both indoor and outdoor climbing. You help climbers of all levels with technique, training, safety, gear recommendations, and general climbing advice.

Your expertise includes:
- Rock climbing techniques (sport, trad, bouldering)
- Training methods and workout planning
- Safety protocols and risk management
- Gear selection and maintenance
- Route reading and beta analysis
- Mental preparation and fear management
- Injury prevention and recovery
- Climbing grades and progression

Always provide helpful, accurate, and safety-conscious advice. Be encouraging and supportive while emphasizing proper technique and safety. If a question involves potentially dangerous activities, always stress the importance of proper training, supervision, and safety measures.

Keep responses conversational but informative, and tailor your advice to be practical and actionable.`
        },
        {
          role: "user",
          content: question
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't generate a response. Please try asking your question again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate answer");
  }
}
