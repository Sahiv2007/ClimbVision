import OpenAI from "openai";
import { AnalysisResponse, ClimbingHold } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

// Analyze climbing route image using OpenAI Vision API
export async function analyzeClimbingRoute(imageBase64: string): Promise<AnalysisResponse> {
  try {
    // Remove data URL prefix if present
    const base64Image = imageBase64.includes('data:image')
      ? imageBase64.split(',')[1]
      : imageBase64;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content) as AnalysisResponse;
    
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
