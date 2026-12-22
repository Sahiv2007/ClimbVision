import type { AnalysisResponse, BetaMove, ClimbingHold } from "@shared/schema";
import type { OkOutput } from "./schema";

export const MAX_HOLDS = 30;
export const MAX_MOVES = 12;
const DUPLICATE_RADIUS = 1.5; // percent of image; holds closer than this are the same hold

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round1 = (n: number) => Math.round(n * 10) / 10;

const V_RE = /^V(B|\d{1,2})\+?$/i;
const YDS_RE = /^5\.\d{1,2}[abcd]?([+-])?(\/\d{1,2}[abcd]?)?$/i;
const FRENCH_RE = /^[1-9][abc]\+?$/i;

/** Canonical form and scale of a grade string, or null if it doesn't look like a known scale. */
export function parseGrade(raw: string): { grade: string; gradeType: "V" | "YDS" | "French" } | null {
  const g = raw.trim().replace(/\s+/g, "");
  if (V_RE.test(g)) return { grade: "V" + g.slice(1).toUpperCase(), gradeType: "V" };
  if (YDS_RE.test(g)) return { grade: g.toLowerCase(), gradeType: "YDS" };
  if (FRENCH_RE.test(g)) return { grade: g.toLowerCase(), gradeType: "French" };
  return null;
}

const MOVE_DIFFICULTIES = ["easy", "moderate", "hard", "crux"] as const;
const normMoveDifficulty = (d: string): BetaMove["difficulty"] => {
  const v = d.toLowerCase().trim();
  if ((MOVE_DIFFICULTIES as readonly string[]).includes(v)) return v as BetaMove["difficulty"];
  if (v === "medium" || v === "intermediate") return "moderate";
  if (v === "very hard" || v === "difficult") return "hard";
  return "moderate";
};

const HOLD_TYPES = ["start", "regular", "crux", "finish"] as const;

/**
 * Turn validated model output into the app's AnalysisResponse and repair what can be repaired.
 * Every repair that changes meaning is reported in `warnings` so nothing is silently "fixed".
 */
export function normalize(out: OkOutput): AnalysisResponse {
  const warnings: string[] = [...out.warnings.map((w) => w.trim()).filter(Boolean)];

  // --- holds ---
  let raw = out.holds.filter((h) => Number.isFinite(h.x) && Number.isFinite(h.y));
  // Some models answer in 0-1 instead of 0-100. Detect "everything is within 0..1" and rescale.
  if (raw.length >= 2 && raw.every((h) => h.x <= 1 && h.y <= 1 && h.x >= 0 && h.y >= 0)) {
    raw = raw.map((h) => ({ ...h, x: h.x * 100, y: h.y * 100 }));
    warnings.push("Hold positions were rescaled; double-check the overlay.");
  }
  let clamped = false;
  const kept: (typeof raw)[number][] = [];
  for (const h of raw) {
    const x = clamp(h.x, 0, 100), y = clamp(h.y, 0, 100);
    if (x !== h.x || y !== h.y) clamped = true;
    const dup = kept.find((k) => Math.hypot(k.x - x, k.y - y) < DUPLICATE_RADIUS);
    if (dup) continue;
    kept.push({ ...h, x, y });
  }
  if (clamped) warnings.push("Some hold positions were outside the photo and were moved to its edge.");
  if (raw.length > MAX_HOLDS) warnings.push(`Only the first ${MAX_HOLDS} holds are shown.`);

  const idMap = new Map<number, number>(); // model's id -> our sequential id
  const holds: ClimbingHold[] = kept.slice(0, MAX_HOLDS).map((h, i) => {
    if (!idMap.has(h.id)) idMap.set(h.id, i + 1);
    const type = (HOLD_TYPES as readonly string[]).includes(h.type) ? (h.type as ClimbingHold["type"]) : "regular";
    return { id: i + 1, type, x: round1(h.x), y: round1(h.y), ...(h.confidence ? { confidence: h.confidence } : {}) };
  });
  // Duplicates we dropped should still resolve for beta references.
  for (const h of raw) {
    if (!idMap.has(h.id)) {
      const near = holds.find((k) => Math.hypot(k.x - clamp(h.x, 0, 100), k.y - clamp(h.y, 0, 100)) < DUPLICATE_RADIUS);
      if (near) idMap.set(h.id, near.id);
    }
  }
  if (holds.length === 0) warnings.push("No individual holds could be located in this photo.");

  // --- beta: re-point references to the renumbered holds, drop dangling ones ---
  let danglingRefs = 0;
  const betaSequence: BetaMove[] = out.betaSequence.slice(0, MAX_MOVES).map((m, i) => {
    const hands: number[] = [];
    for (const ref of m.handPositions) {
      const mapped = idMap.get(ref);
      if (mapped === undefined) danglingRefs++;
      else if (!hands.includes(mapped)) hands.push(mapped);
    }
    return {
      moveNumber: i + 1,
      description: m.description.trim(),
      handPositions: hands.slice(0, 2),
      footPositions: m.footPositions.map((f) => f.trim()).filter(Boolean).slice(0, 4),
      technique: m.technique.trim(),
      difficulty: normMoveDifficulty(m.difficulty),
      tip: m.tip.trim(),
    };
  });
  if (danglingRefs > 0) warnings.push("Some move steps referred to holds that couldn't be matched; check the sequence against the wall.");

  // --- grade ---
  let difficulty = out.difficulty.trim();
  let gradeType: AnalysisResponse["gradeType"] = "V";
  const parsed = parseGrade(difficulty);
  if (parsed) {
    difficulty = parsed.grade;
    gradeType = parsed.gradeType;
    // The grade string wins over the model's gradeType label: "5.10a" is YDS whatever it was called.
  } else {
    gradeType = (["V", "YDS", "French"] as const).find((t) => t === out.gradeType) ?? "V";
    warnings.push(`The grade "${difficulty}" isn't a recognized V, Yosemite or French grade.`);
  }

  const techniques = out.techniques.map((t) => t.trim()).filter(Boolean).slice(0, 6);

  return {
    difficulty,
    gradeType,
    routeType: out.routeType.trim() || "Boulder",
    cruxDescription: out.cruxDescription.trim(),
    techniques,
    holds,
    betaSequence,
    ...(out.routeDescription?.trim() ? { routeDescription: out.routeDescription.trim() } : {}),
    gradeConfidence: out.gradeConfidence ?? "low",
    warnings: Array.from(new Set(warnings)).slice(0, 6),
  };
}
