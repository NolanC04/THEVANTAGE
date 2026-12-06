import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIntake, parseFeedback, impactByModule, audience, MIN_GROUP, SHIFT_ITEMS, type FeedbackRow, type Intake } from "../lib/feedback.ts";

const five = { r_direction: 3, r_action: 3, r_follow: 3, r_aware: 3, r_circle: 3 };

test("intake needs all five statements; everything else is optional", () => {
  assert.equal(typeof parseIntake({}), "string");
  const ok = parseIntake({ ...five });
  assert.ok(typeof ok !== "string" && ok.ratings.length === SHIFT_ITEMS.length && ok.age === null);
  assert.equal(typeof parseIntake({ ...five, age: "12" }), "string");
  assert.equal(typeof parseIntake({ ...five, supervisor_email: "not-an-email" }), "string");
});

test("after-check needs the five statements and a worth rating", () => {
  assert.equal(typeof parseFeedback({ ...five }), "string");
  assert.deepEqual((parseFeedback({ ...five, worth: 6 }) as { worth: number }).worth, 6);
});

test("a module shows nothing but its count below the group minimum", () => {
  const row = (who: string): FeedbackRow & { who: string } => ({ who, program_slug: "aapex", module_number: 1, ratings: [5, 5, 5, 5, 5], worth: 6, change_text: null, fix_text: "x", at: "" });
  const base = new Map(Array.from({ length: 6 }, (_, i) => [`u${i}`, [3, 3, 3, 3, 3]]));
  const few = impactByModule(base, Array.from({ length: MIN_GROUP - 1 }, (_, i) => row(`u${i}`)));
  assert.equal(few[0].shift, null);
  assert.deepEqual(few[0].fixes, []);
  const enough = impactByModule(base, Array.from({ length: MIN_GROUP }, (_, i) => row(`u${i}`)));
  assert.deepEqual(enough[0].shift, [2, 2, 2, 2, 2]);
});

test("audience is counts only", () => {
  const i = (age: number | null): Intake => ({ age, city: null, state: "mt", supervisor_name: null, supervisor_email: null, motivations: null, goals: null, skills: null, passions: null, experiences: null, personality: null, ratings: [4, 4, 4, 4, 4], at: "" });
  const a = audience([i(22), i(30), i(null)]);
  assert.equal(a.n, 3);
  assert.equal(a.baseline, null);
  assert.deepEqual(a.states, [["MT", 3]]);
});
