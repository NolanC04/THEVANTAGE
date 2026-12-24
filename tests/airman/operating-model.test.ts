import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { lineupOf, recallDayOf, recallDue, fieldSetLineups, peerTargets, standbyUsed, missedInARow, needsCheckIn, huddles, week0Done, repsRecorded } from "../../lib/airman/cycle.ts";
import { buildSlides } from "../../lib/airman/slides.ts";
import { SLIDE_MAP, trio, type ModuleContent } from "../../lib/airman/program.ts";

const DAY = 86_400_000;
const read = (f: string) => JSON.parse(readFileSync(`content/aapex/${f}`, "utf8"));
const mods = ["phase1-shield.json", "phase2-sword.json", "phase3-star.json"].flatMap((f) => read(f).modules) as (ModuleContent & { n: number })[];
const lineups = read("lineups.json").lineups as { n: number; modules: number[]; name: string; recall: { day: number; module: number }[] }[];

test("content: 24 modules, each with 5 dilemmas of 3 options and a tension, a framework and a 3-question check", () => {
  assert.deepEqual(mods.map((m) => m.n), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const m of mods) {
    assert.equal(m.dilemmas!.length, 5, `M${m.n} dilemmas`);
    for (const d of m.dilemmas!) { assert.equal(d.options.length, 3); assert.ok(d.tension && d.scenario); }
    assert.equal(m.check!.length, 3, `M${m.n} check`);
    assert.ok(m.framework?.name && m.framework.reveal, `M${m.n} framework`);
  }
});

test("content: 8 lineups, trio k/k+8/k+16, recall on day 2/7/21 by phase, no clinical words", () => {
  assert.equal(lineups.length, 8);
  for (const l of lineups) {
    assert.deepEqual(l.modules, trio(l.n));
    assert.deepEqual(l.recall.map((r) => [r.day, r.module]), trio(l.n).map((n) => [recallDayOf(n), n]));
  }
  assert.equal(lineups[0].name, "Be a better you, the first thing to do");
  const all = JSON.stringify([mods, lineups]);
  assert.equal(/therap|counsel|diagnos|disorder|depress|symptom|treatment/i.test(all), false);
});

test("slide map: first call on 4, framework + dilemmas on 7, Bridge still 8", () => {
  assert.equal(SLIDE_MAP[3].activity, "first_call");
  assert.equal(SLIDE_MAP[6].activity, "dilemmas");
  assert.equal(SLIDE_MAP[7].activity, "bridge");
  const s = buildSlides(17, mods[16]);
  assert.equal(s[6].heading, "Below the Frost Line");
  assert.ok(s[2].body.some((b) => b.includes("party")));
});

test("lineups and recall days", () => {
  assert.deepEqual([1, 9, 17, 8, 24].map(lineupOf), [1, 1, 1, 8, 8]);
  assert.deepEqual([1, 9, 17].map(recallDayOf), [2, 7, 21]);
  const sealed = "2027-03-09T21:00:00Z", t = Date.parse(sealed);
  const es = [{ n: 1, sealed_at: sealed, reviewed: [] }, { n: 9, sealed_at: sealed, reviewed: [] }, { n: 17, sealed_at: sealed, reviewed: [] }];
  assert.deepEqual(recallDue(es, t + 1 * DAY).map((r) => r.n), []);
  assert.deepEqual(recallDue(es, t + 7 * DAY).map((r) => r.n), [1, 9]);
  assert.deepEqual(recallDue([{ ...es[0], reviewed: [2] }, es[1], es[2]], t + 21 * DAY).map((r) => r.n), [9, 17]);
  assert.equal(repsRecorded(3, 4), 7);
});

test("field sets open only for joined, closed lineup classes", () => {
  const sessions = [
    { id: "a", module_numbers: [17, 1, 9], closed_at: "2027-03-09T21:00:00Z", class_id: "c" },
    { id: "b", module_numbers: [2, 10, 18], closed_at: null, class_id: "c" },
    { id: "x", module_numbers: [3], closed_at: "2027-01-01T00:00:00Z", class_id: "c" },
  ];
  assert.deepEqual(fieldSetLineups(sessions, new Set(["a", "b", "x"])), [1]);
  assert.deepEqual(fieldSetLineups(sessions, new Set(["b"])), []);
});

test("peer ring: every post gets two replies, nobody reviews themself", () => {
  const ids = ["e", "a", "d", "b", "c"];
  const got = new Map<string, number>();
  for (const me of ids) for (const t of peerTargets(ids, me)) { assert.notEqual(t, me); got.set(t, (got.get(t) ?? 0) + 1); }
  assert.deepEqual([...got.values()], [2, 2, 2, 2, 2]);
  assert.deepEqual(peerTargets(["a", "b"], "a"), ["b"]);
  assert.deepEqual(peerTargets(["a"], "a"), []);
});

test("standby: once per calendar year", () => {
  assert.equal(standbyUsed([{ standby: true, submitted_at: "2027-04-01T00:00:00Z" }], 2027), true);
  assert.equal(standbyUsed([{ standby: true, submitted_at: "2027-04-01T00:00:00Z" }], 2028), false);
  assert.equal(standbyUsed([{ standby: false, submitted_at: "2027-04-01T00:00:00Z" }], 2027), false);
});

test("early warning: two missed touches in a row; a done touch resets", () => {
  const now = 100;
  assert.equal(missedInARow([{ due: 1, done: false }, { due: 2, done: false }], now), 2);
  assert.equal(needsCheckIn([{ due: 1, done: false }, { due: 2, done: true }, { due: 3, done: false }], now), false);
  assert.equal(needsCheckIn([{ due: 1, done: false }, { due: 2, done: false }, { due: 200, done: false }], now), true);
});

test("huddles of about five, stable", () => {
  const m = Array.from({ length: 15 }, (_, i) => ({ id: `u${String(i).padStart(2, "0")}` }));
  const g = huddles(m);
  assert.equal(g.length, 3);
  assert.ok(g.every((x) => x.length === 5));
  assert.deepEqual(huddles([...m].reverse()), g);
  assert.equal(week0Done({ signedIn: true, cohort: true, agreement: true, t0: false }), false);
});

test("booklets: all 24 modules, three chapters each, choice checks answerable, sources, no clinical words", () => {
  const b = read("booklets.json").booklets as { n: number; hook: string; chapters: { title: string; paragraphs: string[]; check?: { kind: string; options?: string[]; answer?: number } }[]; sources: string[] }[];
  assert.deepEqual(b.map((x) => x.n), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const m of b) {
    assert.ok(m.hook, `M${m.n} hook`);
    assert.equal(m.chapters.length, 3, `M${m.n} chapters`);
    for (const ch of m.chapters) {
      assert.ok(ch.title && ch.paragraphs.length, `M${m.n} chapter text`);
      if (ch.check?.kind === "choice") assert.ok(ch.check.options && ch.check.answer! >= 0 && ch.check.answer! < ch.check.options.length, `M${m.n} answer`);
    }
    assert.ok(m.sources.length > 0, `M${m.n} sources`);
  }
  assert.equal(/therap|counsel|diagnos|disorder|depress|symptom|treatment|streak/i.test(JSON.stringify(b)), false);
});

test("run of show: four-hour evening, each module's play-by-play is 30% of it", async () => {
  const { runOfShow, EVENING_MIN, MODULE_MIN } = await import("../../lib/airman/runofshow.ts");
  for (let k = 1; k <= 8; k++) {
    const s = runOfShow(k);
    assert.equal(s.reduce((n, x) => n + x.min, 0), EVENING_MIN);
    for (const n of trio(k)) assert.equal(s.filter((x) => x.module === n).reduce((a, x) => a + x.min, 0), MODULE_MIN);
    assert.equal(MODULE_MIN / EVENING_MIN, 0.3);
    assert.equal(s[0].t, "1700");
  }
});

test("run of show: 19 steps per lineup, times ascending, learner text never carries the facilitator cue", async () => {
  const { runOfShow, lineupOfSession } = await import("../../lib/airman/runofshow.ts");
  for (let k = 1; k <= 8; k++) {
    const s = runOfShow(k);
    assert.equal(s.length, 19);
    assert.deepEqual(s.filter((x) => x.module).map((x) => x.module).filter((v, i, a) => a.indexOf(v) === i), trio(k));
    for (let i = 1; i < s.length; i++) assert.ok(s[i].t > s[i - 1].t, `L${k} step ${i} time`);
    for (const x of s) assert.ok(!x.learner.includes(x.cue));
  }
  assert.equal(lineupOfSession([1, 9, 17]), 1);
  assert.equal(lineupOfSession([4]), null);
});

test("launchpad: Lineup 1 pages from the 9 Dec decks, answerable checks, no facilitator text or banned words", () => {
  const lp = read("launchpad.json").lineups["1"];
  assert.deepEqual(Object.keys(lp.modules).map(Number).sort((a, b) => a - b), trio(1));
  for (const m of Object.values(lp.modules) as { check: { options: string[]; answer: number }; scenarios: { options: string[] }[]; almanac: { steps: string[] }; lesson: { cards: unknown[] } }[]) {
    assert.ok(m.check.answer >= 0 && m.check.answer < m.check.options.length);
    assert.equal(m.scenarios.length, 2);
    for (const s of m.scenarios) { assert.equal(s.options.length, 3); assert.equal("answer" in s, false); }
    assert.equal(m.almanac.steps.length, 5);
    assert.ok(m.lesson.cards.length >= 4);
  }
  const text = JSON.stringify(lp);
  assert.equal(/\bCUE\b|ANSWER:|SAY:|BOOK DEVICE/.test(text), false);
  assert.equal(/therap|counsel|diagnos|disorder|depress|symptom|treatment|streak/i.test(text.replace(/No streak to keep/g, "")), false);
});


test("M01 review bundle keeps the five scenarios, framework, checks and complete booklet", () => {
  const m = read("imports/m01-reconciliation.json").modules[0];
  assert.equal(m.n, 1);
  assert.equal(m.dilemmas.length, 5);
  assert.equal(m.framework.name, "The Attention Ledger");
  assert.equal(m.check.length, 3);
  assert.equal(m.booklet.chapters.length, 3);
  assert.equal(m.booklet.sources.length, 6);
  assert.equal("closing_law" in m.booklet, false);
  const deck = read("m01-follow-along.json");
  assert.deepEqual(deck.slides.map((s: {slide:number})=>s.slide), [5,6,7,8,9,10,11,12,13]);
  assert.equal(deck.audit.steps.length, 5);
  assert.equal(/FACILITATOR ONLY|CUE:|SAY:|ANSWER:|BOOK DEVICE/.test(JSON.stringify(deck)), false);
});
