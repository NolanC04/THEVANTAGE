import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { checkPublic } from "../lib/rules.ts";
import { SERIES, liveWorkbooks, workbookBySlug, fieldIds, entryId, slugFromEntry } from "../lib/workbooks/registry.ts";
import { cleanWorkbookSave } from "../lib/workbooks/save.ts";
import { FRAMEWORKS } from "../lib/frameworks/registry.ts";

test("every workbook's public copy passes the public rules", () => {
  for (const w of liveWorkbooks()) {
    const fields: Record<string, string> = { title: w.title, promise: w.promise, definition: w.definition, credit: w.definitionCredit ?? "", skills: w.skills.join(" ") };
    for (const s of w.steps) fields[s.id] = JSON.stringify(s);
    const found = checkPublic(fields, { aapexAllowed: false, authorOfRecord: "Nolan Langford" });
    assert.deepEqual(found, [], `${w.slug}: ${found.map((x) => `${x.field}:${x.match}`).join(", ")}`);
  }
  for (const s of SERIES) assert.deepEqual(checkPublic({ t: s.title, p: s.promise }, { aapexAllowed: false, authorOfRecord: "Nolan Langford" }), []);
});

test("the series has eight numbered workbooks and Rare Value is live with seven steps and a Blueprint", () => {
  assert.deepEqual(SERIES.map((s) => s.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  const w = workbookBySlug("rare-value");
  assert.ok(w);
  assert.equal(w.steps.length, 9);
  assert.equal(w.steps[7].title, "Your Rare Value Blueprint");
  assert.equal(w.steps[8].title, "Your 30-day check-in");
  // Every step carries a cited study except the Blueprint, which says plainly that no study backs it.
  for (const s of w.steps) if (s.id !== "s8") assert.ok(s.why.text && s.why.cite, `${s.id} needs a cited why-it-works box`);
  assert.equal(w.steps[7].why.cite, "");
  assert.match(w.worthNote ?? "", /worth as a person/);
});

test("the worked example is labeled fictional and covers every step", () => {
  const w = workbookBySlug("rare-value")!;
  assert.match(w.examplePerson ?? "", /fictional/i);
  for (const s of w.steps) assert.ok(s.example?.length, `${s.id} has no example`);
});

test("every live workbook's PDF ships with the app", () => {
  for (const w of liveWorkbooks()) if (w.pdf) assert.ok(existsSync(new URL(`../content/workbooks/${w.pdf}`, import.meta.url)), w.pdf);
});

test("field ids are unique and match the PDF naming", () => {
  const ids = fieldIds(workbookBySlug("rare-value")!);
  for (const id of ["s1_q1", "s2_scores_1_0", "s2_scores_3_2", "s4_plans_2_then", "s5_traps_5_tick", "s6_skills_5", "s7_grid_work_revenue", "s7_q3", "s8_value_0", "s8_value_2", "s8_plan_4", "s8_said", "s8_did", "s3_q4", "s9_rescore_1_0", "s9_rescore_1_2", "s9_next"]) assert.ok(ids.has(id), id);
});

test("a save keeps only known fields and lands under the workbook prefix", () => {
  const r = cleanWorkbookSave({ slug: "rare-value", answers: { s1_q1: "Plans", s5_traps_1_tick: true, s2_scores_1_1: 4, junk: "x", s1_q2: "   " }, step: 3, summary: " ok " });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.value.framework_id, "workbook:rare-value");
    assert.deepEqual(r.value.data.answers, { s1_q1: "Plans", s5_traps_1_tick: true, s2_scores_1_1: 4 });
    assert.equal(r.value.data.step, 3);
    assert.equal(r.value.summary, "ok");
  }
});

test("the life grid accepts N/A", () => {
  const r = cleanWorkbookSave({ slug: "rare-value", answers: { s7_grid_faith_revenue: "na", s7_grid_work_revenue: 4 } });
  assert.ok(r.ok && r.value.data.answers.s7_grid_faith_revenue === "na");
});

test("bad saves are refused", () => {
  assert.equal((cleanWorkbookSave({ slug: "nope", answers: { s1_q1: "a" } }) as { status: number }).status, 404);
  assert.equal((cleanWorkbookSave({ slug: "rare-value", answers: {} }) as { status: number }).status, 400);
  assert.equal((cleanWorkbookSave({ slug: "rare-value", answers: { s1_q1: "x".repeat(50_000) } }) as { status: number }).status, 413);
  assert.equal((cleanWorkbookSave({ slug: "rare-value", answers: { s1_q1: "a" }, step: 99 }) as { ok: true; value: { data: { step: number } } }).value.data.step, 0);
});

test("workbook entry ids never collide with framework ids", () => {
  assert.equal(slugFromEntry(entryId("rare-value")), "rare-value");
  for (const f of FRAMEWORKS) assert.equal(slugFromEntry(f.id), null);
});
