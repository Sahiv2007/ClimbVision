import OpenAI from "openai";
import { AnalysisResponse, ClimbingHold } from "@shared/schema";

// Created lazily so a missing key only disables the AI features instead of crashing the whole server at startup.
let client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");
  return (client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY }));
}
const MODEL = process.env.OPENAI_MODEL || "gpt-4o";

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

export async function analyzeClimbingRoute(imageBase64: string): Promise<AnalysisResponse> {
  try {
    // Remove data URL prefix if present
    const base64Image = imageBase64.includes('data:image')
      ? imageBase64.split(',')[1]
      : imageBase64;
    const mime = detectImageMime(base64Image);
    if (!mime) throw new Error("Unsupported image format (use JPEG, PNG or WebP)");

    const response = await getClient().chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: 
            "You are an expert rock climbing analyst and route setter. Analyze the climbing wall image to provide detailed beta suggestions with move-by-move guidance. Return a detailed JSON response with the following structure: " +
            "{\n" +
            "  \"difficulty\": \"V5\", // use appropriate grading system (V-scale for bouldering, YDS for sport/trad)\n" +
            "  \"gradeType\": \"V\", // one of: \"V\" (bouldering), \"YDS\" (Yosemite Decimal System), \"French\" (sport climbing)\n" +
            "  \"routeType\": \"Boulder\", // e.g., Boulder, Sport, Trad, etc.\n" +
            "  \"cruxDescription\": \"The most challenging section is...\",\n" +
            "  \"techniques\": [\"Use heel hook on bottom section\", \"Flag right leg during middle sequence\"], // 3-5 technique suggestions\n" +
            "  \"holds\": [ // identify 7-15 key holds with their approximate positions\n" +
            "    { \"id\": 1, \"type\": \"start\", \"x\": 50, \"y\": 75 }, // position as percentage of image dimensions\n" +
            "    { \"id\": 2, \"type\": \"regular\", \"x\": 45, \"y\": 65 },\n" +
            "    { \"id\": 3, \"type\": \"crux\", \"x\": 52, \"y\": 45 },\n" +
            "    { \"id\": 4, \"type\": \"finish\", \"x\": 48, \"y\": 15 }\n" +
            "  ], // hold types: start, regular, crux, finish\n" +
            "  \"betaSequence\": [ // detailed move-by-move beta suggestions\n" +
            "    {\n" +
            "      \"moveNumber\": 1,\n" +
            "      \"description\": \"Start with both hands on the jug holds at the bottom\",\n" +
            "      \"handPositions\": [1, 2], // hold IDs for left and right hand\n" +
            "      \"footPositions\": [\"smear left\", \"right heel hook\"], // foot placement descriptions\n" +
            "      \"technique\": \"Establish solid base position\",\n" +
            "      \"difficulty\": \"easy\",\n" +
            "      \"tip\": \"Keep your core engaged and weight centered\"\n" +
            "    }\n" +
            "  ]\n" +
            "}"
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this climbing wall image and provide detailed beta suggestions. Break down the route into 4-8 sequential moves, identifying the best hand and foot positions for each. Include specific technique advice and tips for each move. Focus on identifying the optimal climbing sequence from start to finish."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mime};base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content ?? "{}") as AnalysisResponse;
    
    return {
      difficulty: result.difficulty,
      gradeType: result.gradeType,
      routeType: result.routeType,
      cruxDescription: result.cruxDescription,
      techniques: result.techniques,
      holds: result.holds.map((hold, index) => ({
        ...hold,
        id: index + 1 // Ensure IDs are sequential
      })),
      betaSequence: result.betaSequence
    };
  } catch (error) {
    console.error("Error analyzing climbing route:", error);
    throw new Error("Failed to analyze climbing route image");
  }
}
