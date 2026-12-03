// Turns a member's answers into a reading. Pure: tests run it directly.
// A program reading uses that program's answers only. The joint reading pools every answer from
// every completed program, so each section firms up as more programs feed it.
import { TRAITS, TENDENCIES, STRENGTHS, itemById, type Trait, type Tendency, type Strength, type ScenarioItem } from "./instruments.ts";

export interface Answer {
  item_id: string;
  program: string;
  value: number;
}

export interface Reading {
  scope: string; // program slug, or "joint"
  programs: string[];
  answered: number;
  traits: Record<Trait, { score: number | null; n: number }>;
  tendencies: Record<Tendency, { score: number | null; n: number }>;
  season: { key: number; name: string; line: string; angle: number } | null;
  strengths: { name: Strength; evidence: string | null; trait: Trait }[];
  tides: { refill: [string, string][]; drain: [string, string][] } | null;
  bearings: { name: string; fit: "strong fit" | "good fit" | "possible fit" }[] | null;
  archetype: { title: string; carry: [Trait, Trait]; growth: Trait; step: string } | null;
  /** Joint only: where a trait moved between the first and the latest program that measured it. */
  shifts: { trait: Trait; from: number; to: number; first: string; last: string }[];
}

/** Below these, a section reads "not enough to read yet" rather than guessing. */
export const MIN = { trait: 2, scenarios: 4 } as const;

const STR_TRAIT: Record<Strength, Trait> = {
  Perseverance: "Discipline", Prudence: "Discipline", "Self-control": "Discipline",
  Leadership: "Outwardness", Humour: "Outwardness",
  Kindness: "Warmth", Fairness: "Warmth", Gratitude: "Warmth",
  "Love of learning": "Curiosity", Creativity: "Curiosity",
  Hope: "Steadiness", Courage: "Steadiness",
};

const SEASONS = [
  { name: "spring", f: (s: Scores) => s.Curiosity + s.Outwardness, line: "Restless in a good way: you start things, chase what is new, and bring other people with you." },
  { name: "summer", f: (s: Scores) => s.Outwardness + s.Warmth, line: "Open and warm: people come to you, and you do your best work in company." },
  { name: "autumn", f: (s: Scores) => s.Discipline + s.Steadiness, line: "Steady and deliberate: you bring things in, finish them properly and keep your head." },
  { name: "winter", f: (s: Scores) => s.Discipline + (100 - s.Outwardness), line: "Inward and exact: you think before you speak and do your best work with room to concentrate." },
];
type Scores = Record<Trait, number>;

const NOUN: Record<Trait, string> = { Curiosity: "Explorer", Discipline: "Builder", Outwardness: "Herald", Warmth: "Keeper", Steadiness: "Anchor" };
const ADJ: Record<Trait, string> = { Curiosity: "Searching", Discipline: "Disciplined", Outwardness: "Bold", Warmth: "Warm", Steadiness: "Steady" };
const STEP: Record<Trait, string> = {
  Curiosity: "try one unfamiliar method a week, on purpose",
  Discipline: "decide the night before what tomorrow must hold",
  Outwardness: "speak first once in every meeting you attend",
  Warmth: "ask one person a real question about how they are doing each day",
  Steadiness: "name what is actually at risk before you react to a setback",
};
const CAREERS: [string, Trait[], Strength[]][] = [
  ["Operations and logistics leadership", ["Discipline", "Steadiness"], ["Leadership", "Prudence"]],
  ["Training and development", ["Warmth", "Outwardness"], ["Leadership", "Kindness"]],
  ["Skilled trades management", ["Discipline", "Steadiness"], ["Perseverance", "Prudence"]],
  ["Research and analysis", ["Curiosity", "Discipline"], ["Love of learning", "Prudence"]],
  ["Starting and running a business", ["Curiosity", "Outwardness"], ["Courage", "Creativity"]],
  ["Coaching and mentoring", ["Warmth", "Steadiness"], ["Kindness", "Hope"]],
  ["Design and creative work", ["Curiosity"], ["Creativity", "Love of learning"]],
  ["Public service and protection", ["Steadiness", "Discipline"], ["Courage", "Fairness"]],
];

const pct = (mean: number) => Math.round(((mean - 1) / 4) * 100);

function constructScores<K extends string>(answers: Answer[], keys: readonly K[]) {
  const sum: Record<string, number> = {}, n: Record<string, number> = {};
  for (const a of answers) {
    const it = itemById(a.item_id)?.item;
    if (!it || it.kind !== "likert" || !keys.includes(it.construct as K)) continue;
    const v = it.key > 0 ? a.value : 6 - a.value;
    sum[it.construct] = (sum[it.construct] ?? 0) + v;
    n[it.construct] = (n[it.construct] ?? 0) + 1;
  }
  return Object.fromEntries(keys.map((k) => [k, { score: (n[k] ?? 0) >= MIN.trait ? pct(sum[k] / n[k]) : null, n: n[k] ?? 0 }])) as Record<K, { score: number | null; n: number }>;
}

export function scoreReading(scope: string, programs: string[], answers: Answer[]): Reading {
  const traits = constructScores(answers, TRAITS);
  const tendencies = constructScores(answers, TENDENCIES);
  const full = TRAITS.every((t) => traits[t].score !== null);
  const s = Object.fromEntries(TRAITS.map((t) => [t, traits[t].score ?? 50])) as Scores;

  // Scenarios
  const chosen = answers
    .map((a) => ({ a, it: itemById(a.item_id)?.item }))
    .filter((x): x is { a: Answer; it: ScenarioItem } => x.it?.kind === "scenario")
    .map(({ a, it }) => it.options[a.value])
    .filter(Boolean);

  let season: Reading["season"] = null;
  let archetype: Reading["archetype"] = null;
  if (full) {
    const r = SEASONS.map((x, k) => ({ k, v: x.f(s) })).sort((a, b) => b.v - a.v);
    const a = r[0].k, b = r[1].k;
    let pre = "", off = 0;
    if (b === (a + 1) % 4) { pre = "late "; off = 22; } else if (b === (a + 3) % 4) { pre = "early "; off = -22; }
    season = { key: a, name: pre + SEASONS[a].name, line: SEASONS[a].line, angle: -45 + a * 90 + off };
    const ord = [...TRAITS].sort((x, y) => s[y] - s[x]);
    archetype = { title: `The ${ADJ[ord[1]]} ${NOUN[ord[0]]}`, carry: [ord[0], ord[1]], growth: ord[4], step: STEP[ord[4]] };
  }

  let strengths: Reading["strengths"] = [];
  if (chosen.length >= MIN.scenarios) {
    const sc = Object.fromEntries(STRENGTHS.map((k) => [k, full ? s[STR_TRAIT[k]] * 0.06 : 0])) as Record<Strength, number>;
    const evs: Partial<Record<Strength, [number, string][]>> = {};
    for (const o of chosen)
      for (const [k, w] of Object.entries(o.weights) as [Strength, number][]) {
        sc[k] += w * 3;
        if (w > 0) (evs[k] ??= []).push([w, o.evidence]);
      }
    const used = new Set<string>();
    strengths = [...STRENGTHS].sort((a, b) => sc[b] - sc[a]).slice(0, 5).map((k) => {
      const c = (evs[k] ?? []).sort((x, y) => y[0] - x[0]).find((x) => !used.has(x[1]));
      if (c) used.add(c[1]);
      return { name: k, evidence: c ? c[1] : null, trait: STR_TRAIT[k] };
    });
  }

  let tides: Reading["tides"] = null;
  if (full) {
    const sig = (t: string) => (chosen.some((o) => o.tide === t) ? 30 : 0);
    const R: [string, number, string][] = [
      ["Quiet time alone", 100 - s.Outwardness, "you lean inward"],
      ["Time with your people", s.Outwardness + sig("people"), "company charges you"],
      ["Learning something new", s.Curiosity + sig("learning"), "curiosity runs high in you"],
      ["Finishing what is open", s.Discipline + sig("finishing"), "loose ends weigh on you"],
      ["Building or being outdoors", 45 + sig("making"), "your free time goes to making"],
      ["One-on-one conversation", s.Warmth + sig("conflict"), "you read individuals well"],
    ];
    const D: [string, number, string][] = [
      ["Crowds and long meetings", 100 - s.Outwardness, "groups cost you energy"],
      ["Unclear orders", s.Discipline + sig("unclear"), "you need the standard defined"],
      ["Repetitive work", s.Curiosity, "sameness dulls you"],
      ["Conflict left unresolved", s.Warmth + sig("conflict") / 2, "friction stays with you"],
      ["Last-minute changes", 100 - s.Steadiness + s.Discipline / 2, "you invest in the plan"],
      ["Idle time", s.Discipline / 2 + s.Outwardness / 2, "you need something moving"],
    ];
    const top = (a: [string, number, string][]) => a.sort((x, y) => y[1] - x[1]).slice(0, 3).map(([n, , w]) => [n, w] as [string, string]);
    tides = { refill: top(R), drain: top(D) };
  }

  let bearings: Reading["bearings"] = null;
  if (full) {
    const names = new Set(strengths.map((x) => x.name));
    bearings = CAREERS.map(([name, tr, sk]) => ({ name, v: tr.reduce((a, t) => a + s[t], 0) / tr.length + sk.filter((k) => names.has(k)).length * 12 }))
      .sort((a, b) => b.v - a.v)
      .slice(0, 3)
      .map(({ name, v }) => ({ name, fit: v >= 70 ? "strong fit" : v >= 55 ? "good fit" : "possible fit" }));
  }

  return { scope, programs, answered: answers.length, traits, tendencies, season, strengths, tides, bearings, archetype, shifts: [] };
}

/**
 * The joint reading: every answer from every completed program, pooled.
 * @param completed program slugs in the order the member completed them
 */
export function jointReading(completed: string[], answers: Answer[]): Reading {
  const pooled = answers.filter((a) => completed.includes(a.program));
  const r = scoreReading("joint", completed, pooled);
  const per = completed.map((p) => ({ p, r: scoreReading(p, [p], pooled.filter((a) => a.program === p)) }));
  for (const t of TRAITS) {
    const seen = per.filter((x) => x.r.traits[t].score !== null);
    if (seen.length < 2) continue;
    const first = seen[0], last = seen[seen.length - 1];
    const from = first.r.traits[t].score!, to = last.r.traits[t].score!;
    if (Math.abs(to - from) >= 8) r.shifts.push({ trait: t, from, to, first: first.p, last: last.p });
  }
  return r;
}
