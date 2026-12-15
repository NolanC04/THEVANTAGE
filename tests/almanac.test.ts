import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INSTRUMENTS, instrumentFor, itemsForModule, cleanAnswer, TRAITS } from "../lib/almanac/instruments.ts";
import { scoreReading, jointReading, type Answer } from "../lib/almanac/score.ts";
import { isComplete, cohortModuleOpen, JOINT_MIN } from "../lib/almanac/completion.ts";
import { checkPublic } from "../lib/rules.ts";

const aapex = instrumentFor("aapex")!;
const answerAll = (program: string, likert: (i: number) => number, pick: (i: number) => number): Answer[] =>
  aapex.items.map((p, i) => ({ item_id: p.item.id, program, value: p.item.kind === "likert" ? likert(i) : pick(i) }));

test("AAPEX items sit in real modules, have unique ids, and cover every trait", () => {
  const ids = aapex.items.map((p) => p.item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of aapex.items) assert.ok(p.module >= 1 && p.module <= 24);
  for (const t of TRAITS) assert.ok(aapex.items.filter((p) => p.item.kind === "likert" && p.item.construct === t).length >= 4, t);
  assert.ok(aapex.items.filter((p) => p.item.kind === "scenario").length >= 8);
});

test("item copy passes the public rules (no clinical, partisan, rank or AAPEX language)", () => {
  for (const ins of INSTRUMENTS)
    for (const p of ins.items) {
      const fields: Record<string, string> = { text: p.item.text };
      if (p.item.kind === "scenario") p.item.options.forEach((o, k) => { fields[`o${k}`] = o.text; fields[`e${k}`] = o.evidence; });
      assert.deepEqual(checkPublic(fields, { aapexAllowed: false, authorOfRecord: "Nolan Langford" }), [], p.item.id);
    }
});

test("draft instruments are admin-only; answers to closed items are refused", () => {
  assert.equal(aapex.status, "draft");
  assert.deepEqual(itemsForModule("aapex", 1, false), []);
  assert.ok(itemsForModule("aapex", 1, true).length > 0);
  assert.equal(cleanAnswer({ item_id: "aapex.c1", value: 3 }, false).ok, false);
  assert.equal(cleanAnswer({ item_id: "aapex.c1", value: 3 }, true).ok, true);
  assert.equal(cleanAnswer({ item_id: "aapex.c1", value: 6 }, true).ok, false);
  assert.equal(cleanAnswer({ item_id: "aapex.s1", value: 3 }, true).ok, true);
  assert.equal(cleanAnswer({ item_id: "aapex.s1", value: 4 }, true).ok, false);
  assert.equal(cleanAnswer({ item_id: "nope", value: 1 }, true).ok, false);
});

test("a full set of answers produces every section", () => {
  const r = scoreReading("aapex", ["aapex"], answerAll("aapex", (i) => 1 + (i % 5), (i) => i % 4));
  for (const t of TRAITS) assert.notEqual(r.traits[t].score, null);
  assert.ok(r.season && r.archetype && r.tides && r.bearings);
  assert.equal(r.strengths.length, 5);
  assert.equal(new Set(r.strengths.map((s) => s.evidence).filter(Boolean)).size, r.strengths.filter((s) => s.evidence).length, "no evidence line repeats");
});

test("reverse-keyed items score the right way round", () => {
  const agreeAll = scoreReading("aapex", ["aapex"], answerAll("aapex", () => 5, () => 0));
  // Every trait has two positive and two reverse items in AAPEX, so agreeing with everything lands mid-range.
  for (const t of TRAITS) assert.ok(Math.abs(agreeAll.traits[t].score! - 50) <= 25, `${t} ${agreeAll.traits[t].score}`);
});

test("thin data says so instead of guessing", () => {
  const r = scoreReading("aapex", ["aapex"], [{ item_id: "aapex.c1", program: "aapex", value: 5 }]);
  assert.equal(r.traits.Curiosity.score, null);
  assert.equal(r.season, null);
  assert.deepEqual(r.strengths, []);
  assert.equal(r.archetype, null);
});

test("the joint reading pools completed programs only and reports real shifts", () => {
  const early = answerAll("aapex", (i) => (aapex.items[i].item.kind === "likert" && aapex.items[i].item.construct === "Steadiness" ? 2 : 3), () => 1);
  const later = answerAll("identity", (i) => (aapex.items[i].item.kind === "likert" && aapex.items[i].item.construct === "Steadiness" ? 4 : 3), () => 2);
  const unfinished = answerAll("value", () => 5, () => 3);
  const j = jointReading(["aapex", "identity"], [...early, ...later, ...unfinished]);
  assert.equal(j.answered, early.length + later.length);
  assert.deepEqual(j.programs, ["aapex", "identity"]);
  assert.ok(j.shifts.some((s) => s.trait === "Steadiness" && s.first === "aapex" && s.last === "identity"));
  assert.ok(!j.shifts.some((s) => s.trait === "Curiosity"));
});

test("completion: self-paced needs every published module sealed; cohort waits for graduation", () => {
  assert.equal(isComplete({ mode: "self_paced" }, [1, 2, 3], [1, 2], false), false);
  assert.equal(isComplete({ mode: "self_paced" }, [1, 2, 3], [3, 2, 1], false), true);
  assert.equal(isComplete({ mode: "self_paced" }, [], [], false), false);
  assert.equal(isComplete({ mode: "cohort" }, [1, 2, 3], [1, 2, 3], false), false);
  assert.equal(isComplete({ mode: "cohort" }, [1, 2, 3], [1], true), true);
  assert.equal(cohortModuleOpen([1, 2], 3), false);
  assert.equal(JOINT_MIN, 2);
});

test("the migration keeps answers and readings owner-only, and readings hidden until revealed", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261203000000_almanac_readings.sql", import.meta.url), "utf8");
  const owner = (sql.match(/create policy[^;]+;/g) ?? []).filter((p) => /almanac_(responses|readings)/.test(p));
  assert.equal(owner.length, 2);
  assert.ok(owner.every((p) => /auth\.uid\(\)/.test(p) && !/is_staff|facilitator|admin/.test(p)));
  assert.ok(/almanac_readings[^;]+revealed_at is not null/.test(sql));
});
