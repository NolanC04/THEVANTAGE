import { test } from "node:test";
import assert from "node:assert/strict";
import { toSeeds, pickSeed, weekKey, type Line } from "../lib/letter/seeds.ts";
import { parseLetter } from "../lib/letter/prompt.ts";

const L = (text: string, heading = false, edited = "2026-11-01T00:00:00Z"): Line => ({ id: text, text, heading, edited });
const notes = "V1 (Diagnosis): a sample line long enough to count as material for one weekly letter draft.";

test("modules become seeds; held sections and sealed or AAPEX material never do", () => {
  const seeds = toSeeds([
    L("PROGRAM 1: SAMPLE"), L("Module: Open One"), L(notes),
    L("Module: Names AAPEX"), L(notes),
    L("Module: Sealed"), L(`${notes} The Hurried Heart`),
    L("Module: Empty"),
    L("Held / Flagged / Blocked / Deferred", true), L("Module: Held One"), L(notes),
  ]);
  assert.deepEqual(seeds.map((s) => s.key), ["sample/open one"]);
});

test("a recent edit jumps the line; used seeds never repeat", () => {
  const lines = ["A", "B", "C", "D", "E"].flatMap((n) => [L(`Module: ${n}`), L(notes, false, n === "D" ? "2026-12-25T00:00:00Z" : "2026-11-01T00:00:00Z")]);
  const seeds = toSeeds(lines);
  const now = new Date("2026-12-28T00:00:00Z");
  assert.equal(pickSeed(seeds, new Set(), now)?.title, "D");
  assert.equal(pickSeed(seeds, new Set(["/d", "/a"]), now)?.title, "B");
  assert.equal(pickSeed(seeds, new Set(seeds.map((s) => s.key)), now), null);
});

test("week key follows ISO weeks across the new year", () => {
  assert.equal(weekKey(new Date("2026-12-28T13:00:00Z")), "2026-W53");
  assert.equal(weekKey(new Date("2027-01-04T13:00:00Z")), "2027-W01");
});

test("the title line is split from the letter", () => {
  assert.deepEqual(parseLetter("# A Title\n\nBody.", "x"), { title: "A Title", body_md: "Body." });
  assert.equal(parseLetter("Body only.", "Fallback").title, "Fallback");
});
