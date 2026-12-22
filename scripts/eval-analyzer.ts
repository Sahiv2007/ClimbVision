/**
 * Measure the route analyzer against photos whose answers you know.
 *
 *   OPENAI_API_KEY=... npm run eval:analyzer -- --cases eval/cases.json --repeat 3
 *
 * See eval/README.md for the case file format. Makes REAL OpenAI calls (costs money).
 */
import fs from "fs";
import path from "path";
import { analyzeWithMeta, AnalyzerError } from "../server/analyzer";
import { aggregate, scoreRun, type CaseResult, type CaseTruth, type RunOutcome } from "../server/analyzer/scoring";

interface EvalCase { id: string; image: string; routeHint?: string; truth?: CaseTruth; notes?: string }

function arg(name: string, fallback?: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const MIME: Record<string, string> = { ".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".webp": "webp" };
const pct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(0)}%`);
const num = (x: number | null, d = 1) => (x === null ? "n/a" : x.toFixed(d));

async function main() {
  if (!process.env.OPENAI_API_KEY) throw new Error("Set OPENAI_API_KEY to run the evaluation.");
  const casesPath = path.resolve(arg("cases", "eval/cases.json")!);
  const repeat = Math.max(1, Number(arg("repeat", "1")));
  const limit = Number(arg("limit", "0")) || Infinity;
  const cases: EvalCase[] = JSON.parse(fs.readFileSync(casesPath, "utf8")).slice(0, limit);
  const baseDir = path.dirname(casesPath);

  console.log(`Evaluating ${cases.length} case(s) x ${repeat} run(s) with ${process.env.OPENAI_MODEL || "gpt-4o"}\n`);
  const results: CaseResult[] = [];

  for (const c of cases) {
    const file = path.resolve(baseDir, c.image);
    const ext = path.extname(file).toLowerCase();
    if (!MIME[ext]) { console.log(`skip ${c.id}: unsupported extension ${ext}`); continue; }
    const dataUrl = `data:image/${MIME[ext]};base64,${fs.readFileSync(file).toString("base64")}`;
    const runs: CaseResult["runs"] = [];
    for (let i = 0; i < repeat; i++) {
      let outcome: RunOutcome;
      try {
        const m = await analyzeWithMeta(dataUrl, { routeHint: c.routeHint });
        outcome = { status: "ok", result: m.result, attempts: m.attempts, latencyMs: m.latencyMs, promptTokens: m.usage.promptTokens, completionTokens: m.usage.completionTokens };
      } catch (e) {
        outcome = e instanceof AnalyzerError && e.kind === "unclear"
          ? { status: "unclear", error: e.message }
          : { status: "error", error: (e as Error).message };
      }
      runs.push({ outcome, score: scoreRun(outcome, c.truth ?? {}) });
    }
    results.push({ id: c.id, truth: c.truth ?? {}, runs });
    const first = runs[0];
    console.log(
      `${c.id.padEnd(28)} truth=${(c.truth?.grade ?? "?").padEnd(6)} ` +
      runs.map((r) => (r.outcome.status === "ok" ? `${r.outcome.result!.difficulty}(${r.outcome.result!.gradeConfidence})` : r.outcome.status.toUpperCase())).join(" "),
      first.score.holds ? `holds F1=${first.score.holds.f1.toFixed(2)}` : "",
    );
  }

  const agg = aggregate(results);
  console.log("\n==== SUMMARY ====");
  console.log(`runs: ${agg.runs} | ok ${pct(agg.okRate)} | photo unclear ${pct(agg.unclearRate)} | errors ${pct(agg.errorRate)} | needed a retry ${pct(agg.retryRate)}`);
  if (agg.refusalRecall !== null) console.log(`deliberately bad photos correctly refused: ${pct(agg.refusalRecall)} | good photos wrongly refused: ${pct(agg.falseRefusalRate)}`);
  else console.log(`good photos wrongly refused as unclear: ${pct(agg.falseRefusalRate)} (add bad photos with "expectUnclear": true to test refusals)`);
  console.log(`grade: exact ${pct(agg.gradeExact)} | within 1 step ${pct(agg.gradeWithinOne)} | mean |error| ${num(agg.gradeMeanAbsStepError)} steps (on right-scale answers)${agg.gradeWrongScaleRate > 0 ? ` | answered in the WRONG grading system ${pct(agg.gradeWrongScaleRate)}` : ""}`);
  for (const [lvl, v] of Object.entries(agg.gradeWithinOneByConfidence)) console.log(`  when model says "${lvl}" confidence: n=${v.n}, within 1 step ${pct(v.withinOne)}`);
  console.log(`holds (only cases with ground-truth holds): precision ${pct(agg.holdPrecision)} | recall ${pct(agg.holdRecall)} | F1 ${num(agg.holdF1, 2)} | mean position error ${num(agg.holdMeanErrorPct)}% of image`);
  console.log(`consistency across repeats (same grade): ${pct(agg.gradeConsistency)}`);
  console.log(`latency ${num(agg.meanLatencyMs === null ? null : agg.meanLatencyMs / 1000)}s | tokens in ${num(agg.meanPromptTokens, 0)} out ${num(agg.meanCompletionTokens, 0)} per run`);

  const outDir = path.resolve("eval/results");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o", repeat, summary: agg, cases: results }, null, 2));
  console.log(`\nFull results: ${outFile}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
