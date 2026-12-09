import { test } from "node:test";
import assert from "node:assert/strict";
import { extractJson, pickWritable } from "../lib/forge/parse.ts";
import { OPERATIONS_PUBLIC } from "../lib/forge/operations.ts";

test("FORGE's answer is read fenced or bare, and junk is a visible error", () => {
  assert.deepEqual(extractJson('Here:\n```json\n{"summary":"x","changes":{}}\n```'), { summary: "x", changes: {} });
  assert.deepEqual(extractJson('{"summary":"y"}'), { summary: "y" });
  assert.throws(() => extractJson("no json here"), /expected shape/);
});

test("FORGE can only change the fields its lane allows (never a Closing Law)", () => {
  const out = pickWritable({ learn_md: "new", closing_draft: "nope", lineup: { name: "x" } }, ["learn_md", "dilemmas"]);
  assert.deepEqual(out, { learn_md: "new" });
});

test("the six FORGE operations plus placement", () => {
  assert.deepEqual(OPERATIONS_PUBLIC.map((o) => o.id), ["refine", "adapt", "add", "dissect", "overhaul", "remove", "place"]);
});
