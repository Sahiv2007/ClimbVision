import type OpenAI from "openai";
import type { AnalysisResponse } from "@shared/schema";
import { getClient, MODEL, detectImageMime } from "../openai";
import { SYSTEM_PROMPT, userPrompt } from "./prompt";
import { modelOutputSchema } from "./schema";
import { normalize } from "./normalize";

/**
 * - "unclear":        the model says the photo can't be analyzed (not a wall, too blurry, ...) -> 422
 * - "invalid_output": the model kept returning unusable output                               -> 502
 * - "upstream":       OpenAI itself failed (network, quota, rate limit, bad key)             -> 502/503
 */
export class AnalyzerError extends Error {
  constructor(
    public kind: "unclear" | "invalid_output" | "upstream",
    message: string,
    public cause?: unknown,
  ) {
    super(message);
  }
}

export interface AnalyzeOptions {
  /** Free-text description of which route to analyze, e.g. "the red holds". */
  routeHint?: string;
}

export interface AnalyzeMeta {
  result: AnalysisResponse;
  attempts: number;
  latencyMs: number;
  usage: { promptTokens: number; completionTokens: number };
}

const MAX_OUTPUT_TOKENS = 3000;
const MAX_ATTEMPTS = 2; // first try + one repair/retry

export function cleanRouteHint(hint: unknown): string | undefined {
  if (typeof hint !== "string") return undefined;
  // eslint-disable-next-line no-control-regex
  const cleaned = hint.replace(/[\u0000-\u001f\u007f"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  return cleaned || undefined;
}

export async function analyzeWithMeta(imageBase64: string, opts: AnalyzeOptions = {}): Promise<AnalyzeMeta> {
  const started = Date.now();
  const base64 = imageBase64.includes("data:image") ? imageBase64.split(",")[1] : imageBase64;
  const mime = detectImageMime(base64);
  if (!mime) throw new AnalyzerError("invalid_output", "Unsupported image format (use JPEG, PNG or WebP)");

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: [
        { type: "text", text: userPrompt(cleanRouteHint(opts.routeHint)) },
        { type: "image_url", image_url: { url: `data:${mime};base64,${base64}` } },
      ],
    },
  ];

  const usage = { promptTokens: 0, completionTokens: 0 };
  let lastProblem = "";

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let completion: OpenAI.Chat.ChatCompletion;
    try {
      completion = await getClient().chat.completions.create({
        model: MODEL,
        messages,
        response_format: { type: "json_object" },
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: 0.2, // we want the same photo to give (nearly) the same answer
      });
    } catch (err) {
      throw new AnalyzerError("upstream", "The AI service request failed", err);
    }
    usage.promptTokens += completion.usage?.prompt_tokens ?? 0;
    usage.completionTokens += completion.usage?.completion_tokens ?? 0;

    const choice = completion.choices[0];
    if (choice?.message?.refusal) throw new AnalyzerError("unclear", "The AI declined to analyze this photo.");
    const content = choice?.message?.content ?? "";

    if (choice?.finish_reason === "length") {
      lastProblem = "Your reply was cut off. Reply again with fewer holds and shorter text, as complete valid JSON.";
    } else {
      let json: unknown;
      try {
        json = JSON.parse(content);
      } catch {
        lastProblem = "Your reply was not valid JSON. Reply again with only the JSON object.";
      }
      if (json !== undefined) {
        const parsed = modelOutputSchema.safeParse(json);
        if (parsed.success) {
          if (parsed.data.status === "unclear") throw new AnalyzerError("unclear", parsed.data.reason);
          return {
            result: normalize(parsed.data),
            attempts: attempt,
            latencyMs: Date.now() - started,
            usage,
          };
        }
        lastProblem =
          "Your JSON did not match the required shape: " +
          parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ") +
          ". Reply again with corrected JSON only.";
      }
    }

    // Give the model its own answer back plus what was wrong, for one more try.
    messages.push({ role: "assistant", content: content || "(empty)" }, { role: "user", content: lastProblem });
  }

  throw new AnalyzerError("invalid_output", `The AI returned an unusable analysis (${lastProblem})`);
}

export async function analyzeClimbingRoute(imageBase64: string, opts: AnalyzeOptions = {}): Promise<AnalysisResponse> {
  return (await analyzeWithMeta(imageBase64, opts)).result;
}
