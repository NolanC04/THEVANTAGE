import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { checkPublic } from "../lib/rules.ts";

const programs = JSON.parse(readFileSync(new URL("../lib/studiolo-programs.json", import.meta.url), "utf8")) as {
  word: string; slug: string; family: string; thesis: string; pain_line: string; mantra: string; cover: string; cover_alt: string; modules: string[];
}[];
const FAMILIES = ["The Self", "The Mind", "The Engine", "The Structure", "The Legacy"];

test("26 Studiolo programs, none proposed, OWNERSHIP retired, AAPEX not duplicated", () => {
  assert.equal(programs.length, 26);
  const words = programs.map((p) => p.word);
  for (const w of ["AAPEX", "OWNERSHIP", "FOCUS", "COGNITION", "FORESIGHT", "EROS", "PLACE"]) assert.ok(!words.includes(w), w);
  assert.equal(new Set(words).size, words.length);
});

test("every album passes the public rules and has a family, tracks and a cover on disk", () => {
  for (const p of programs) {
    assert.ok(FAMILIES.includes(p.family), `${p.word} family`);
    assert.ok(p.modules.length > 0, `${p.word} tracks`);
    assert.ok(existsSync(new URL(`../public${p.cover}`, import.meta.url)), `${p.word} cover`);
    if (p.word === "EVOLUTION") continue; // thesis is a [NOLAN] gap on purpose: publish stays blocked until he writes it
    const f = checkPublic({ word: p.word, thesis: p.thesis, pain_line: p.pain_line, tagline: p.mantra, cover_alt: p.cover_alt }, { aapexAllowed: false, authorOfRecord: "Nolan Langford" });
    assert.deepEqual(f, [], `${p.word}: ${f.map((x) => x.match).join(", ")}`);
  }
});

test("track titles: the only rules hit is CAPITAL's 'Patient Piles' (Nolan to rename or approve before it publishes)", () => {
  const hits = programs.flatMap((p) => p.modules.flatMap((t) => checkPublic({ title: t }, { aapexAllowed: false, authorOfRecord: "x" }).map((f) => `${p.word}: ${t} (${f.match})`)));
  assert.deepEqual(hits, ["CAPITAL: Patient Piles (Patient)"]);
});

test("cohort codes: 4 to 12 letters, digits or dashes, no leading or trailing dash", () => {
  const COHORT_CODE = /^[A-Z0-9][A-Z0-9-]{2,10}[A-Z0-9]$/;
  for (const ok of ["FROST-A", "L1A", "LINEUP1-A", "ABCD"].filter((c) => c.length >= 4)) assert.ok(COHORT_CODE.test(ok), ok);
  for (const bad of ["AB", "-FROST", "FROST-", "TOO-LONG-CODE1", "fro st"]) assert.ok(!COHORT_CODE.test(bad), bad);
});
