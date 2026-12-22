import type { AnalysisResponse } from "@shared/schema";

// ---- grade comparison ----------------------------------------------------------------------

const V_LIST = ["VB", ...Array.from({ length: 18 }, (_, i) => `V${i}`)];
const YDS_LIST: string[] = [
  ...[5, 6, 7, 8, 9].map((n) => `5.${n}`),
  ...Array.from({ length: 6 }, (_, i) => i + 10).flatMap((n) => ["a", "b", "c", "d"].map((l) => `5.${n}${l}`)),
];
const FRENCH_LIST = Array.from({ length: 6 }, (_, i) => i + 4).flatMap((n) =>
  ["a", "a+", "b", "b+", "c", "c+"].map((l) => `${n}${l}`),
);

/** Position of a grade on its scale (a "step" = one notch), or null if unknown. */
export function gradeIndex(grade: string): { scale: "V" | "YDS" | "French"; index: number } | null {
  const g = grade.trim();
  if (/^v/i.test(g)) {
    const i = V_LIST.indexOf("V" + g.slice(1).toUpperCase().replace(/\+$/, ""));
    return i >= 0 ? { scale: "V", index: i } : null;
  }
  if (g.startsWith("5.")) {
    let k = g.toLowerCase();
    // "5.10" with no letter is ~b; "5.10-" ~a/b; "5.10+" ~c/d. Keep it simple and consistent.
    const m = k.match(/^5\.(\d{1,2})([abcd])?([+-])?/);
    if (!m) return null;
    const n = Number(m[1]);
    if (n < 10) k = `5.${n}`;
    else k = `5.${n}${m[2] ?? (m[3] === "+" ? "c" : m[3] === "-" ? "a" : "b")}`;
    const i = YDS_LIST.indexOf(k);
    return i >= 0 ? { scale: "YDS", index: i } : null;
  }
  if (/^[1-9][abc]\+?$/i.test(g)) {
    const i = FRENCH_LIST.indexOf(g.toLowerCase());
    return i >= 0 ? { scale: "French", index: i } : null;
  }
  return null;
}

/** Signed step difference (predicted - truth) if both are on the same scale, else null. */
export function gradeStepError(predicted: string, truth: string): number | null {
  const p = gradeIndex(predicted), t = gradeIndex(truth);
  if (!p || !t || p.scale !== t.scale) return null;
  return p.index - t.index;
}

// ---- hold matching -------------------------------------------------------------------------

export interface TruthHold { type?: string; x: number; y: number }

export interface HoldScore {
  predicted: number;
  truth: number;
  matched: number;
  precision: number;
  recall: number;
  f1: number;
  meanErrorPct: number | null; // mean distance of matched pairs, in % of image size
  startFinishAgreement: number | null; // of matched truth start/finish holds, fraction typed the same
}

/**
 * Greedy one-to-one matching of predicted holds to ground-truth holds within `radius` (percent of
 * the image). Greedy-by-distance is not optimal in theory but is stable, simple and explainable.
 */
export function scoreHolds(pred: { type: string; x: number; y: number }[], truth: TruthHold[], radius = 6): HoldScore {
  const pairs: { pi: number; ti: number; d: number }[] = [];
  pred.forEach((p, pi) => truth.forEach((t, ti) => {
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    if (d <= radius) pairs.push({ pi, ti, d });
  }));
  pairs.sort((a, b) => a.d - b.d);
  const usedP = new Set<number>(), usedT = new Set<number>();
  const matches: { pi: number; ti: number; d: number }[] = [];
  for (const pr of pairs) {
    if (usedP.has(pr.pi) || usedT.has(pr.ti)) continue;
    usedP.add(pr.pi); usedT.add(pr.ti); matches.push(pr);
  }
  const precision = pred.length ? matches.length / pred.length : 0;
  const recall = truth.length ? matches.length / truth.length : 0;
  const sf = matches.filter((m) => ["start", "finish"].includes(truth[m.ti].type ?? ""));
  return {
    predicted: pred.length,
    truth: truth.length,
    matched: matches.length,
    precision,
    recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    meanErrorPct: matches.length ? matches.reduce((s, m) => s + m.d, 0) / matches.length : null,
    startFinishAgreement: sf.length ? sf.filter((m) => pred[m.pi].type === truth[m.ti].type).length / sf.length : null,
  };
}

// ---- per-case and aggregate ----------------------------------------------------------------

export interface CaseTruth {
  /** The photo is deliberately unusable (blurry, dark, not a wall): the right answer is "unclear". */
  expectUnclear?: boolean;
  grade?: string;
  routeType?: string;
  holds?: TruthHold[];
}

export interface RunOutcome {
  status: "ok" | "unclear" | "error";
  result?: AnalysisResponse;
  attempts?: number;
  latencyMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  error?: string;
}

export interface CaseScore {
  gradeExact: boolean | null;
  gradeWithinOne: boolean | null;
  gradeStepError: number | null;
  holds: HoldScore | null;
}

export function scoreRun(outcome: RunOutcome, truth: CaseTruth): CaseScore {
  const r = outcome.result;
  let exact: boolean | null = null, withinOne: boolean | null = null, stepError: number | null = null;
  if (r && truth.grade && gradeIndex(truth.grade)) {
    stepError = gradeStepError(r.difficulty, truth.grade);
    if (stepError === null) {
      // Answered on a different scale (V-grade for a 5.10 route) or with an unparseable grade: that is
      // simply wrong. It must count against accuracy, not silently drop out of it.
      exact = false;
      withinOne = false;
    } else {
      exact = stepError === 0;
      withinOne = Math.abs(stepError) <= 1;
    }
  }
  return {
    gradeExact: exact,
    gradeWithinOne: withinOne,
    gradeStepError: stepError,
    holds: r && truth.holds?.length ? scoreHolds(r.holds, truth.holds) : null,
  };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const rate = (xs: (boolean | null)[]) => { const v = xs.filter((x): x is boolean => x !== null); return v.length ? v.filter(Boolean).length / v.length : null; };

export interface CaseResult { id: string; truth: CaseTruth; runs: { outcome: RunOutcome; score: CaseScore }[] }

/** Fraction of repeated runs that agree with the most common grade (1 = perfectly consistent). */
export function gradeConsistency(runs: RunOutcome[]): number | null {
  const grades = runs.map((r) => r.result?.difficulty).filter((g): g is string => !!g);
  if (grades.length < 2) return null;
  const counts = new Map<string, number>();
  grades.forEach((g) => counts.set(g, (counts.get(g) ?? 0) + 1));
  return Math.max(...Array.from(counts.values())) / grades.length;
}

export function aggregate(cases: CaseResult[]) {
  const runs = cases.flatMap((c) => c.runs);
  const ok = runs.filter((r) => r.outcome.status === "ok");
  const byConf: Record<string, { n: number; withinOne: number | null }> = {};
  for (const lvl of ["low", "medium", "high"]) {
    const sub = ok.filter((r) => r.outcome.result?.gradeConfidence === lvl);
    byConf[lvl] = { n: sub.length, withinOne: rate(sub.map((r) => r.score.gradeWithinOne)) };
  }
  const expectUnclearRuns = cases.filter((c) => c.truth.expectUnclear).flatMap((c) => c.runs);
  const normalRuns = cases.filter((c) => !c.truth.expectUnclear).flatMap((c) => c.runs);
  const holdScores = ok.map((r) => r.score.holds).filter((h): h is HoldScore => !!h);
  return {
    cases: cases.length,
    runs: runs.length,
    okRate: runs.length ? ok.length / runs.length : 0,
    unclearRate: runs.length ? runs.filter((r) => r.outcome.status === "unclear").length / runs.length : 0,
    errorRate: runs.length ? runs.filter((r) => r.outcome.status === "error").length / runs.length : 0,
    // Of deliberately bad photos, how often the model correctly said "unclear"; and of good photos, how often it wrongly did.
    refusalRecall: expectUnclearRuns.length ? expectUnclearRuns.filter((r) => r.outcome.status === "unclear").length / expectUnclearRuns.length : null,
    falseRefusalRate: normalRuns.length ? normalRuns.filter((r) => r.outcome.status === "unclear").length / normalRuns.length : null,
    retryRate: ok.length ? ok.filter((r) => (r.outcome.attempts ?? 1) > 1).length / ok.length : 0,
    gradeExact: rate(ok.map((r) => r.score.gradeExact)),
    gradeWithinOne: rate(ok.map((r) => r.score.gradeWithinOne)),
    // answers that were graded but not on a comparable scale; counted as wrong above
    gradeWrongScaleRate: ok.filter((r) => r.score.gradeExact === false && r.score.gradeStepError === null).length / Math.max(1, ok.filter((r) => r.score.gradeExact !== null).length),
    gradeMeanAbsStepError: mean(ok.map((r) => r.score.gradeStepError).filter((x): x is number => x !== null).map(Math.abs)),
    gradeWithinOneByConfidence: byConf,
    holdPrecision: mean(holdScores.map((h) => h.precision)),
    holdRecall: mean(holdScores.map((h) => h.recall)),
    holdF1: mean(holdScores.map((h) => h.f1)),
    holdMeanErrorPct: mean(holdScores.map((h) => h.meanErrorPct).filter((x): x is number => x !== null)),
    gradeConsistency: mean(cases.map((c) => gradeConsistency(c.runs.map((r) => r.outcome))).filter((x): x is number => x !== null)),
    meanLatencyMs: mean(runs.map((r) => r.outcome.latencyMs).filter((x): x is number => x !== undefined)),
    meanPromptTokens: mean(runs.map((r) => r.outcome.promptTokens).filter((x): x is number => x !== undefined)),
    meanCompletionTokens: mean(runs.map((r) => r.outcome.completionTokens).filter((x): x is number => x !== undefined)),
  };
}
