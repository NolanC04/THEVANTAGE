import { test } from "node:test";
import assert from "node:assert/strict";
import { waveSchedule, cleanRating, supervisorMeans, newToken, hashToken } from "../../lib/airman/verification.ts";

test("baseline closes the day before Lineup 1 Group A; follow-up is 60–90 days after Lineup 8 Group B", () => {
  const s = waveSchedule();
  const t0 = s.find((w) => w.wave === "T0")!, t3 = s.find((w) => w.wave === "T3")!;
  assert.equal(t0.closes, "2027-03-08");
  assert.equal(t0.opens, "2027-02-23");
  assert.equal(t3.opens, "2028-02-07");
  assert.equal(t3.closes, "2028-03-08");
  assert.equal(s.find((w) => w.wave === "S1")!.opens, "2027-03-19");
  assert.deepEqual(s.map((w) => w.opens), [...s.map((w) => w.opens)].sort());
});

test("ratings need every item on the scale, and nothing is accepted before items exist", () => {
  assert.throws(() => cleanRating([], [1]), /not approved/);
  assert.throws(() => cleanRating(["a", "b"], [3]), /every item/);
  assert.throws(() => cleanRating(["a"], [6]), /every item/);
  assert.deepEqual(cleanRating(["a", "b"], ["2", 5]), [2, 5]);
});

test("supervisor means stay hidden below the report threshold", () => {
  const rows = [1, 2, 3, 4].map((v) => ({ wave: "S0", responses: [v, 5] }));
  assert.equal(supervisorMeans(rows, 2, 5)[0].means, null);
  assert.equal(supervisorMeans(rows, 2, 5)[0].n, 4);
  assert.deepEqual(supervisorMeans([...rows, { wave: "S0", responses: [5, 5] }], 2, 5)[0].means, [3, 5]);
});

test("only the token hash is stored and it matches the raw token", () => {
  const t = newToken();
  assert.equal(t.hash, hashToken(t.raw));
  assert.notEqual(t.raw, t.hash);
  assert.ok(t.raw.length >= 32);
});
