import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeStepError, scoreHolds, aggregate, gradeConsistency, scoreRun, type CaseResult, type RunOutcome } from "./scoring";

test("V grade step error", () => {
  assert.equal(gradeStepError("V4", "V4"), 0);
  assert.equal(gradeStepError("V5", "V3"), 2);
  assert.equal(gradeStepError("V2", "V3"), -1);
  assert.equal(gradeStepError("VB", "V0"), -1);
});

test("YDS ordering across the 5.9 / 5.10a boundary and letterless grades", () => {
  assert.equal(gradeStepError("5.10a", "5.9"), 1);
  assert.equal(gradeStepError("5.10c", "5.10a"), 2);
  assert.equal(gradeStepError("5.10", "5.10b"), 0); // letterless == b
  assert.equal(gradeStepError("5.11a", "5.10d"), 1);
});

test("French grades", () => {
  assert.equal(gradeStepError("6a+", "6a"), 1);
  assert.equal(gradeStepError("7a", "6c+"), 1);
});

test("different scales or unknown grades are not comparable", () => {
  assert.equal(gradeStepError("V4", "5.10a"), null);
  assert.equal(gradeStepError("hard", "V4"), null);
});

test("hold matching is one-to-one within the radius", () => {
  const truth = [{ type: "start", x: 10, y: 10 }, { type: "finish", x: 50, y: 50 }, { x: 90, y: 90 }];
  const pred = [{ type: "start", x: 12, y: 11 }, { type: "regular", x: 52, y: 50 }, { type: "regular", x: 52.5, y: 50 }, { type: "regular", x: 30, y: 70 }];
  const s = scoreHolds(pred, truth);
  assert.equal(s.matched, 2); // the second prediction near (50,50) can't reuse the same truth hold
  assert.equal(s.precision, 0.5);
  assert.ok(Math.abs(s.recall - 2 / 3) < 1e-9);
  assert.equal(s.startFinishAgreement, 0.5); // start matched start; finish predicted as regular
});

test("empty prediction scores zero, not NaN", () => {
  const s = scoreHolds([], [{ x: 1, y: 1 }]);
  assert.deepEqual([s.precision, s.recall, s.f1], [0, 0, 0]);
});

const okRun = (grade: string, conf = "medium"): RunOutcome => ({
  status: "ok", attempts: 1,
  result: { difficulty: grade, gradeConfidence: conf as any, gradeType: "V", routeType: "Boulder", cruxDescription: "", techniques: [], holds: [] },
});

test("consistency and aggregate", () => {
  assert.equal(gradeConsistency([okRun("V3"), okRun("V3"), okRun("V4")]), 2 / 3);
  assert.equal(gradeConsistency([okRun("V3")]), null);
  const mk = (id: string, truth: string, runs: RunOutcome[]): CaseResult => ({
    id, truth: { grade: truth },
    runs: runs.map((outcome) => ({ outcome, score: { gradeExact: outcome.result ? outcome.result.difficulty === truth : null, gradeWithinOne: outcome.result ? Math.abs(gradeStepError(outcome.result.difficulty, truth)!) <= 1 : null, gradeStepError: outcome.result ? gradeStepError(outcome.result.difficulty, truth) : null, holds: null } })),
  });
  const agg = aggregate([mk("a", "V3", [okRun("V3", "high")]), mk("b", "V3", [okRun("V6", "low")]), mk("c", "V3", [{ status: "unclear" }])]);
  assert.equal(agg.runs, 3);
  assert.equal(agg.unclearRate, 1 / 3);
  assert.equal(agg.gradeExact, 0.5);
  assert.equal(agg.gradeWithinOneByConfidence.high.withinOne, 1);
  assert.equal(agg.gradeWithinOneByConfidence.low.withinOne, 0);
});

test("refusal metrics: bad photos should be refused, good photos should not", () => {
  const run = (outcome: RunOutcome) => ({ outcome, score: { gradeExact: null, gradeWithinOne: null, gradeStepError: null, holds: null } });
  const agg = aggregate([
    { id: "blurry", truth: { expectUnclear: true }, runs: [run({ status: "unclear" }), run(okRun("V3"))] },
    { id: "good", truth: { grade: "V3" }, runs: [run(okRun("V3")), run({ status: "unclear" })] },
  ]);
  assert.equal(agg.refusalRecall, 0.5);
  assert.equal(agg.falseRefusalRate, 0.5);
  assert.equal(aggregate([{ id: "g", truth: {}, runs: [run(okRun("V1"))] }]).refusalRecall, null);
});

test("an answer on the wrong grading scale counts as wrong, not as missing", () => {
  const outcome = okRun("V4");
  const s = scoreRun(outcome, { grade: "5.10a" });
  assert.deepEqual([s.gradeExact, s.gradeWithinOne, s.gradeStepError], [false, false, null]);
  // an unscorable TRUTH grade is still excluded rather than counted against the model
  assert.deepEqual([scoreRun(outcome, { grade: "banana" }).gradeExact, scoreRun(outcome, {}).gradeExact], [null, null]);
  const agg = aggregate([{ id: "x", truth: { grade: "5.10a" }, runs: [{ outcome, score: s }] }]);
  assert.equal(agg.gradeExact, 0);
  assert.equal(agg.gradeWrongScaleRate, 1);
});
