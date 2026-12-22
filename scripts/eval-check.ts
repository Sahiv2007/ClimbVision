/**
 * Audit eval/cases.json before spending money on an evaluation run.
 *   npm run eval:check -- [--cases eval/cases.json]
 * Exits 1 if anything would break the run; prints warnings for things that would make results misleading.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { parseGrade } from "../server/analyzer/normalize";
import { gradeIndex } from "../server/analyzer/scoring";

function arg(name: string, fallback?: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

interface Case { id?: string; image?: string; routeHint?: string; truth?: { grade?: string; expectUnclear?: boolean; holds?: { type?: string; x: number; y: number }[] } }

const MAX_BYTES = 10 * 1024 * 1024;
const OK_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const HOLD_TYPES = new Set(["start", "regular", "crux", "finish", undefined]);

async function main() {
  const casesPath = path.resolve(arg("cases", "eval/cases.json")!);
  if (!fs.existsSync(casesPath)) throw new Error(`${casesPath} not found. Create it with eval/label.html (see eval/README.md).`);
  const cases: Case[] = JSON.parse(fs.readFileSync(casesPath, "utf8"));
  if (!Array.isArray(cases)) throw new Error("cases.json must be a JSON array.");
  const base = path.dirname(casesPath);

  const errors: string[] = [], warnings: string[] = [];
  const err = (id: string, m: string) => errors.push(`${id}: ${m}`);
  const warn = (id: string, m: string) => warnings.push(`${id}: ${m}`);
  const ids = new Set<string>();
  const gradeCount = new Map<string, number>();
  const scaleCount = new Map<string, number>();
  let withGrade = 0, withHolds = 0, withHint = 0, unclear = 0;

  for (const [i, c] of Array.from(cases.entries())) {
    const id = c.id ?? `#${i + 1}`;
    if (!c.id) err(id, "missing id");
    else if (ids.has(c.id)) err(id, "duplicate id");
    ids.add(id);

    if (!c.image) { err(id, "missing image path"); continue; }
    const file = path.resolve(base, c.image);
    if (!OK_EXT.has(path.extname(file).toLowerCase())) err(id, `unsupported image type ${path.extname(file)} (use jpg, png or webp)`);
    else if (!fs.existsSync(file)) err(id, `image not found: ${c.image}`);
    else {
      if (fs.statSync(file).size > MAX_BYTES) err(id, "image is over 10 MB (the app rejects these); run npm run eval:prep");
      try {
        const m = await sharp(file).metadata();
        if ((m.orientation ?? 1) > 1) warn(id, `has EXIF rotation (orientation ${m.orientation}); hold positions may be rotated. Run npm run eval:prep`);
        if (Math.min(m.width ?? 0, m.height ?? 0) < 500) warn(id, `small image (${m.width}x${m.height}); holds may be unreadable`);
      } catch { err(id, "image file is unreadable or corrupt"); }
    }

    const t = c.truth ?? {};
    if (t.expectUnclear) {
      unclear++;
      if (t.grade || t.holds?.length) warn(id, 'marked expectUnclear but also has a grade/holds; those will be ignored by "refusal" scoring');
    } else if (!t.grade) {
      warn(id, "no grade: this photo adds nothing to the grade metrics");
    }
    if (t.grade) {
      withGrade++;
      if (!parseGrade(t.grade)) err(id, `grade "${t.grade}" isn't a V, Yosemite (5.x) or French grade`);
      else if (!gradeIndex(t.grade)) warn(id, `grade "${t.grade}" is outside the scored range; accuracy can't be computed for it`);
      else {
        const g = parseGrade(t.grade)!;
        gradeCount.set(g.grade, (gradeCount.get(g.grade) ?? 0) + 1);
        scaleCount.set(g.gradeType, (scaleCount.get(g.gradeType) ?? 0) + 1);
      }
    }
    if (t.holds?.length) {
      withHolds++;
      if (t.holds.length < 3) warn(id, "fewer than 3 truth holds; hold scores for this photo will be noisy");
      if (t.holds.length > 30) warn(id, "more than 30 truth holds; the analyzer keeps at most 30");
      for (const h of t.holds) {
        if (!(h.x >= 0 && h.x <= 100 && h.y >= 0 && h.y <= 100)) err(id, `hold at (${h.x}, ${h.y}) is outside 0-100`);
        if (!HOLD_TYPES.has(h.type)) err(id, `unknown hold type "${h.type}"`);
      }
      if (!t.holds.some((h) => h.type === "start")) warn(id, "no start hold marked");
      if (!t.holds.some((h) => h.type === "finish")) warn(id, "no finish hold marked");
    }
    if (c.routeHint) withHint++;
  }

  // ---- coverage: does this set support meaningful conclusions? ----
  const n = cases.length;
  console.log(`\n${n} case(s): ${withGrade} with a grade, ${withHolds} with hold positions, ${withHint} with a route hint, ${unclear} deliberately-bad photos`);
  console.log("grades: " + (Array.from(gradeCount.entries()).sort().map(([g, c]) => `${g}x${c}`).join("  ") || "(none)"));
  if (n < 30) warnings.push(`Only ${n} cases. Below ~30, one photo moves "within 1 step" by 3+ points; treat results as anecdotes, not measurements.`);
  if (withGrade && Math.max(...Array.from(gradeCount.values())) / withGrade > 0.4) warnings.push("One grade is more than 40% of your photos. The analyzer could score well just by always guessing it. Add variety.");
  if (scaleCount.size > 1) warnings.push(`Mixed grade scales (${Array.from(scaleCount.keys()).join(", ")}). Fine, but each scale needs enough photos on its own.`);
  if (withGrade && gradeCount.size < 4) warnings.push("Fewer than 4 distinct grades; accuracy across difficulty can't be judged.");
  if (unclear === 0) warnings.push('No deliberately bad photos. Add ~3-5 blurry/dark/not-a-wall photos with "expectUnclear": true to test refusals.');
  if (withHolds < 10) warnings.push(`Only ${withHolds} photos with hold positions. Hold precision/recall needs ~10+ to mean much (labeling holds is the slow part: do it for a subset).`);

  for (const w of warnings) console.log(`warning  ${w}`);
  for (const e of errors) console.log(`ERROR    ${e}`);
  console.log(errors.length ? `\n${errors.length} error(s): fix these before running the evaluation.` : `\nNo errors. ${warnings.length ? "Review the warnings, then run: npm run eval:analyzer" : "Ready: npm run eval:analyzer"}`);
  process.exit(errors.length ? 1 : 0);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
