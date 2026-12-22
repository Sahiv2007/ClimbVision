import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, parseGrade } from "./normalize";
import type { OkOutput } from "./schema";

const base = (over: Partial<OkOutput> = {}): OkOutput => ({
  status: "ok", difficulty: "V3", routeType: "Boulder", cruxDescription: "c", techniques: ["heel hook"],
  holds: [], betaSequence: [], warnings: [], ...over,
});
const hold = (id: number, x: number, y: number, type = "regular") => ({ id, type, x, y });
const move = (handPositions: number[], extra = {}) => ({
  description: "d", handPositions, footPositions: ["f"], technique: "t", difficulty: "moderate", tip: "x", ...extra,
});

test("renumbers holds sequentially AND re-points beta references (the old code broke this)", () => {
  const out = normalize(base({
    holds: [hold(10, 20, 80, "start"), hold(7, 40, 50), hold(3, 60, 20, "finish")],
    betaSequence: [move([10, 7]), move([7, 3])],
  }));
  assert.deepEqual(out.holds.map((h) => h.id), [1, 2, 3]);
  assert.deepEqual(out.betaSequence![0].handPositions, [1, 2]);
  assert.deepEqual(out.betaSequence![1].handPositions, [2, 3]);
});

test("drops beta references to holds that don't exist and warns", () => {
  const out = normalize(base({ holds: [hold(1, 20, 80)], betaSequence: [move([1, 99])] }));
  assert.deepEqual(out.betaSequence![0].handPositions, [1]);
  assert.ok(out.warnings!.some((w) => /referred to holds/.test(w)));
});

test("rescales 0-1 coordinates and says so", () => {
  const out = normalize(base({ holds: [hold(1, 0.5, 0.8), hold(2, 0.4, 0.3)] }));
  assert.deepEqual([out.holds[0].x, out.holds[0].y], [50, 80]);
  assert.ok(out.warnings!.some((w) => /rescaled/.test(w)));
});

test("does not rescale when any coordinate is > 1", () => {
  const out = normalize(base({ holds: [hold(1, 0.5, 80), hold(2, 40, 30)] }));
  assert.equal(out.holds[0].x, 0.5);
});

test("clamps out-of-image coordinates and warns", () => {
  const out = normalize(base({ holds: [hold(1, 130, -5)] }));
  assert.deepEqual([out.holds[0].x, out.holds[0].y], [100, 0]);
  assert.ok(out.warnings!.some((w) => /outside the photo/.test(w)));
});

test("merges duplicate holds but keeps their beta references valid", () => {
  const out = normalize(base({ holds: [hold(1, 50, 50), hold(2, 50.4, 50.2), hold(3, 10, 10)], betaSequence: [move([2])] }));
  assert.equal(out.holds.length, 2);
  assert.deepEqual(out.betaSequence![0].handPositions, [1]);
});

test("unknown hold types become regular; unknown move difficulty becomes moderate", () => {
  const out = normalize(base({ holds: [hold(1, 10, 10, "jug")], betaSequence: [move([1], { difficulty: "medium" })] }));
  assert.equal(out.holds[0].type, "regular");
  assert.equal(out.betaSequence![0].difficulty, "moderate");
});

test("grade string wins over the model's gradeType label; canonical form", () => {
  assert.equal(normalize(base({ difficulty: "5.10a", gradeType: "V" })).gradeType, "YDS");
  assert.equal(normalize(base({ difficulty: "v4" })).difficulty, "V4");
  assert.equal(normalize(base({ difficulty: "6B+" })).gradeType, "French");
});

test("unrecognized grade is kept but flagged", () => {
  const out = normalize(base({ difficulty: "pretty hard" }));
  assert.equal(out.difficulty, "pretty hard");
  assert.ok(out.warnings!.some((w) => /isn't a recognized/.test(w)));
});

test("no holds produces a warning; confidence defaults to low", () => {
  const out = normalize(base());
  assert.ok(out.warnings!.some((w) => /No individual holds/.test(w)));
  assert.equal(out.gradeConfidence, "low");
});

test("caps holds, moves and warnings", () => {
  const holds = Array.from({ length: 50 }, (_, i) => hold(i + 1, (i * 7) % 100, (i * 13) % 100));
  const out = normalize(base({ holds, betaSequence: Array.from({ length: 30 }, () => move([1])), warnings: ["a", "b", "c", "d", "e", "f", "g", "h"] }));
  assert.ok(out.holds.length <= 30);
  assert.equal(out.betaSequence!.length, 12);
  assert.ok(out.warnings!.length <= 6);
  assert.deepEqual(out.betaSequence!.map((m) => m.moveNumber), Array.from({ length: 12 }, (_, i) => i + 1));
});

test("parseGrade", () => {
  assert.deepEqual(parseGrade("V10"), { grade: "V10", gradeType: "V" });
  assert.deepEqual(parseGrade("VB"), { grade: "VB", gradeType: "V" });
  assert.equal(parseGrade("5.11b")?.gradeType, "YDS");
  assert.equal(parseGrade("7a+")?.gradeType, "French");
  assert.equal(parseGrade("hard"), null);
  assert.equal(parseGrade("V"), null);
});
