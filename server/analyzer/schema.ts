import { z } from "zod";

// What we accept from the model. Lenient where models are sloppy (strings for numbers, odd enums),
// strict about structure. normalize.ts then turns this into the app's AnalysisResponse.

const level = z.enum(["low", "medium", "high"]).catch("medium");

const hold = z.object({
  id: z.coerce.number(),
  type: z.string().default("regular"),
  x: z.coerce.number(),
  y: z.coerce.number(),
  confidence: level.optional(),
});

const move = z.object({
  moveNumber: z.coerce.number().optional(),
  description: z.string().default(""),
  handPositions: z.array(z.coerce.number()).default([]),
  footPositions: z.array(z.string()).default([]),
  technique: z.string().default(""),
  difficulty: z.string().default("moderate"),
  tip: z.string().default(""),
});

export const okOutputSchema = z.object({
  status: z.literal("ok"),
  routeDescription: z.string().optional(),
  difficulty: z.string().min(1),
  gradeType: z.string().optional(),
  gradeConfidence: level.optional(),
  routeType: z.string().default("Boulder"),
  cruxDescription: z.string().default(""),
  techniques: z.array(z.string()).default([]),
  holds: z.array(hold),
  betaSequence: z.array(move).default([]),
  warnings: z.array(z.string()).default([]),
});

export const unclearOutputSchema = z.object({
  status: z.literal("unclear"),
  reason: z.string().default("The photo could not be analyzed."),
});

export const modelOutputSchema = z.discriminatedUnion("status", [okOutputSchema, unclearOutputSchema]);
export type OkOutput = z.infer<typeof okOutputSchema>;
export type ModelOutput = z.infer<typeof modelOutputSchema>;
