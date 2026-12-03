// The Almanac's instruments: the questions each program carries, placed in its modules.
// Members answer them inside the lessons; nothing is scored in front of them. The reading is
// written in the background and opens only when the program is complete (see completion.ts).
//
// Items are written in our own words. The trait scales follow the public-domain Big Five
// research tradition (IPIP); no licensed test, item or brand name is used anywhere.
// Results are approximations for self-knowledge, never a clinical or diagnostic measure.
//
// Status: an instrument is "draft" until Nolan approves it as author of record. Draft items
// are shown to the admin only, exactly like held frameworks.

export const TRAITS = ["Curiosity", "Discipline", "Outwardness", "Warmth", "Steadiness"] as const;
export type Trait = (typeof TRAITS)[number];
export const TENDENCIES = ["Strategic edge", "Self-regard", "Coolness under pressure"] as const;
export type Tendency = (typeof TENDENCIES)[number];
export const STRENGTHS = [
  "Perseverance", "Leadership", "Fairness", "Hope", "Prudence", "Love of learning",
  "Humour", "Kindness", "Courage", "Self-control", "Gratitude", "Creativity",
] as const;
export type Strength = (typeof STRENGTHS)[number];

export interface LikertItem {
  id: string;
  kind: "likert";
  construct: Trait | Tendency;
  key: 1 | -1;
  text: string;
}
export interface ScenarioOption {
  text: string;
  weights: Partial<Record<Strength, number>>;
  /** Shown back on the reading as the evidence for a strength. Second person, no capital. */
  evidence: string;
  /** Tide signals this choice carries. */
  tide?: string;
}
export interface ScenarioItem {
  id: string;
  kind: "scenario";
  text: string;
  options: ScenarioOption[];
}
export type Item = LikertItem | ScenarioItem;
export interface Placed {
  module: number;
  item: Item;
}

export type InstrumentStatus = "draft" | "approved";
export interface Instrument {
  program: string; // program slug
  status: InstrumentStatus;
  author_of_record: string | null;
  /** Shown to the admin on draft instruments. */
  note?: string;
  items: Placed[];
}

export { LIKERT_LABELS } from "./labels.ts";

const L = (id: string, construct: Trait | Tendency, key: 1 | -1, text: string): LikertItem => ({ id, kind: "likert", construct, key, text });

// ---------- AAPEX (draft, 2 Dec 2026) ----------
// 34 items over 24 modules: 20 trait statements, 6 tendency statements, 8 scenarios.
// Placement follows each module's subject where one fits (e.g. Reframe carries a setback item,
// Your Strengths carries a scenario, Difficult Conversations carries the credit-taking scenario).
const AAPEX_ITEMS: Placed[] = [
  { module: 1, item: L("aapex.c1", "Curiosity", 1, "I go looking for ideas outside my usual lane.") },
  { module: 1, item: L("aapex.w1", "Warmth", 1, "I notice quickly when someone near me is struggling.") },
  { module: 2, item: L("aapex.d1", "Discipline", 1, "I finish what I start, even when it gets dull.") },
  { module: 2, item: L("aapex.d2", "Discipline", 1, "I plan my week before it begins.") },
  {
    module: 3,
    item: {
      id: "aapex.s1", kind: "scenario", text: "A project you lead slips two weeks behind. What do you do first?",
      options: [
        { text: "Rework the plan and the order of tasks", weights: { Prudence: 2, "Self-control": 1 }, evidence: "when a project slipped, you went back to the plan before anything else" },
        { text: "Pull the team together and reset who owns what", weights: { Leadership: 2, Fairness: 1 }, evidence: "when a project slipped, you reset ownership across the team" },
        { text: "Put in the extra hours yourself until it is back on track", weights: { Perseverance: 2 }, evidence: "when a project slipped, you absorbed the extra hours yourself" },
        { text: "Look for a different way to get there faster", weights: { Creativity: 2, "Love of learning": 1 }, evidence: "when a project slipped, you looked for a new route rather than a harder push" },
      ],
    },
  },
  { module: 4, item: L("aapex.st1", "Steadiness", 1, "I bounce back quickly from a bad day.") },
  { module: 4, item: L("aapex.st2", "Steadiness", -1, "A small setback can sour my whole mood.") },
  { module: 5, item: L("aapex.st3", "Steadiness", -1, "I worry about things that may never happen.") },
  { module: 5, item: L("aapex.c2", "Curiosity", 1, "I want to understand how things work under the surface.") },
  { module: 6, item: L("aapex.o1", "Outwardness", 1, "Being around a group gives me energy.") },
  { module: 6, item: L("aapex.w2", "Warmth", 1, "I would rather cooperate than compete with the people around me.") },
  {
    module: 7,
    item: {
      id: "aapex.s2", kind: "scenario", text: "You have a free Saturday with nothing planned.",
      options: [
        { text: "Dig into something you have been curious about", weights: { "Love of learning": 2 }, evidence: "an empty Saturday goes to something you want to understand", tide: "learning" },
        { text: "Finally finish a task that has been hanging over you", weights: { Perseverance: 1, "Self-control": 1 }, evidence: "an empty Saturday goes to clearing what is unfinished", tide: "finishing" },
        { text: "Get people together", weights: { Humour: 1, Leadership: 1 }, evidence: "an empty Saturday goes to gathering people", tide: "people" },
        { text: "Get outside or build something", weights: { Creativity: 1, Hope: 1 }, evidence: "an empty Saturday goes to making things or being outdoors", tide: "making" },
      ],
    },
  },
  { module: 8, item: L("aapex.st4", "Steadiness", 1, "I stay calm when plans fall apart.") },
  { module: 9, item: L("aapex.o2", "Outwardness", 1, "I am comfortable taking the floor and speaking first.") },
  { module: 9, item: L("aapex.e1", "Self-regard", 1, "I expect to be recognised for what I bring.") },
  { module: 10, item: L("aapex.d3", "Discipline", -1, "I leave tasks until the last minute.") },
  {
    module: 10,
    item: {
      id: "aapex.s3", kind: "scenario", text: "You are handed a task with no clear instructions.",
      options: [
        { text: "Ask until you know exactly what is expected", weights: { Prudence: 1, "Self-control": 1 }, evidence: "you will not start a vague task until the standard is clear", tide: "unclear" },
        { text: "Make your best call and adjust later", weights: { Courage: 2 }, evidence: "you start a vague task on your own judgement" },
        { text: "Work out the purpose, then design your own approach", weights: { Creativity: 1, "Love of learning": 1 }, evidence: "you turn a vague task into your own design" },
        { text: "Find someone who has done it before", weights: { Gratitude: 1, Prudence: 1 }, evidence: "you go to people who have done it before" },
      ],
    },
  },
  { module: 11, item: L("aapex.e2", "Self-regard", 1, "I am usually more capable than the people around me.") },
  {
    module: 12,
    item: {
      id: "aapex.s4", kind: "scenario", text: "Someone on your team is taking credit for another member's work.",
      options: [
        { text: "Raise it with them privately, today", weights: { Courage: 2, Fairness: 1 }, evidence: "you would confront credit-taking the same day" },
        { text: "Make sure the right person gets credit in front of the group", weights: { Fairness: 2, Leadership: 1 }, evidence: "you correct the record in public so credit lands where it belongs" },
        { text: "Check on the person who got overlooked", weights: { Kindness: 2 }, evidence: "your first move on credit-taking is toward the person who lost out", tide: "conflict" },
        { text: "Watch whether it happens again before acting", weights: { Prudence: 2 }, evidence: "you wait for a pattern before you act on a slight" },
      ],
    },
  },
  { module: 12, item: L("aapex.w3", "Warmth", -1, "I can be blunt enough to hurt people.") },
  { module: 13, item: L("aapex.g1", "Strategic edge", 1, "I think about how to position myself before I act.") },
  { module: 13, item: L("aapex.g2", "Strategic edge", 1, "I will keep my plans to myself to keep an advantage.") },
  {
    module: 14,
    item: {
      id: "aapex.s5", kind: "scenario", text: "Someone gets you out of a tight spot.",
      options: [
        { text: "Thank them properly and remember it", weights: { Gratitude: 2 }, evidence: "you make a point of thanking people and remembering it" },
        { text: "Pay them back as soon as you can", weights: { Fairness: 2 }, evidence: "you settle debts quickly" },
        { text: "Look for a chance to do the same for someone else", weights: { Kindness: 2 }, evidence: "you pass help forward to someone else" },
        { text: "Work out how to avoid that spot next time", weights: { Prudence: 1, "Self-control": 1 }, evidence: "after being helped, you fix what put you there" },
      ],
    },
  },
  { module: 14, item: L("aapex.w4", "Warmth", -1, "Other people's problems aren't really my business.") },
  { module: 15, item: L("aapex.d4", "Discipline", -1, "My space and gear tend to be disorganised.") },
  { module: 16, item: L("aapex.k1", "Coolness under pressure", 1, "Risk excites me more than it worries me.") },
  { module: 17, item: L("aapex.o3", "Outwardness", -1, "After time with people, I need quiet to recharge.") },
  {
    module: 18,
    item: {
      id: "aapex.s6", kind: "scenario", text: "You are offered a hard role nobody else wants.",
      options: [
        { text: "Take it. Hard things are where you grow", weights: { Courage: 2, Hope: 1 }, evidence: "you take the hard role because it will grow you" },
        { text: "Take it, if you can set the terms first", weights: { Prudence: 1, Leadership: 1 }, evidence: "you take hard roles on your own terms" },
        { text: "Take it and see it through however long it runs", weights: { Perseverance: 2 }, evidence: "you commit to hard roles for the full distance" },
        { text: "Pass unless it fits where you are going", weights: { "Self-control": 2 }, evidence: "you turn down hard roles that pull you off course" },
      ],
    },
  },
  { module: 19, item: L("aapex.c3", "Curiosity", -1, "I prefer to stick with methods I already know.") },
  {
    module: 20,
    item: {
      id: "aapex.s7", kind: "scenario", text: "Things are going badly and morale is low.",
      options: [
        { text: "Crack a joke to break the tension", weights: { Humour: 2 }, evidence: "when morale drops, you lift the room with humour" },
        { text: "Remind everyone what you are working toward", weights: { Hope: 2, Leadership: 1 }, evidence: "when morale drops, you point people back at the goal" },
        { text: "Quietly take on more of the load", weights: { Perseverance: 1, Kindness: 1 }, evidence: "when morale drops, you carry more without saying so" },
        { text: "Name the problem plainly and set the next step", weights: { Courage: 1, Leadership: 1, Prudence: 1 }, evidence: "when morale drops, you name the problem and set the next step" },
      ],
    },
  },
  { module: 20, item: L("aapex.k2", "Coolness under pressure", 1, "I can stay detached when others get emotional.") },
  { module: 21, item: L("aapex.c4", "Curiosity", -1, "Abstract or philosophical talk bores me.") },
  { module: 22, item: L("aapex.o4", "Outwardness", -1, "At events where I know few people, I keep to the edges.") },
  {
    module: 23,
    item: {
      id: "aapex.s8", kind: "scenario", text: "Late at night you are tempted to skip tomorrow's early start.",
      options: [
        { text: "Go to bed now. The start is not optional", weights: { "Self-control": 2 }, evidence: "you protect an early start even when tempted" },
        { text: "Set things up so tomorrow is easy to begin", weights: { Prudence: 1, "Self-control": 1 }, evidence: "you design tomorrow so it is easy to keep" },
        { text: "Skip it and make it up later", weights: { Humour: 1, "Self-control": -1 }, evidence: "you allow yourself to skip and catch up" },
        { text: "Text someone to hold you to it", weights: { Perseverance: 1, Gratitude: 1 }, evidence: "you use other people to keep your commitments" },
      ],
    },
  },
  { module: 24, item: L("aapex.st5", "Steadiness", 1, "Pressure tends to sharpen me rather than rattle me.") },
];

export const INSTRUMENTS: Instrument[] = [
  {
    program: "aapex",
    status: "draft",
    author_of_record: null,
    note: "Drafted 2 Dec 2026 from the Almanac beta. Approve the wording and placements, then set status to approved with you as author of record.",
    items: AAPEX_ITEMS,
  },
  // Further programs (Identity, Value, …) add their own instrument when they publish. [NOLAN: items per program]
];

export const instrumentFor = (program: string) => INSTRUMENTS.find((i) => i.program === program) ?? null;

/** Instruments a viewer may answer: approved for everyone, drafts for the admin only. */
export function liveInstrument(program: string, admin: boolean): Instrument | null {
  const ins = instrumentFor(program);
  if (!ins) return null;
  return ins.status === "approved" || admin ? ins : null;
}

export function itemsForModule(program: string, module: number, admin: boolean): Item[] {
  return liveInstrument(program, admin)?.items.filter((p) => p.module === module).map((p) => p.item) ?? [];
}

const ALL_ITEMS = new Map<string, { program: string; module: number; item: Item }>();
for (const ins of INSTRUMENTS) for (const p of ins.items) ALL_ITEMS.set(p.item.id, { program: ins.program, module: p.module, item: p.item });
export const itemById = (id: string) => ALL_ITEMS.get(id) ?? null;

/** Validates one answer. Likert: 1–5. Scenario: an option index. */
export function cleanAnswer(body: unknown, admin: boolean): { ok: true; value: { item_id: string; program: string; module: number; value: number } } | { ok: false; error: string; status: number } {
  const b = (body ?? {}) as Record<string, unknown>;
  const hit = typeof b.item_id === "string" ? itemById(b.item_id) : null;
  if (!hit || !liveInstrument(hit.program, admin)) return { ok: false, error: "That question isn't open.", status: 404 };
  const v = b.value;
  if (typeof v !== "number" || !Number.isInteger(v)) return { ok: false, error: "Pick an answer first.", status: 400 };
  const max = hit.item.kind === "likert" ? 5 : hit.item.options.length - 1;
  const min = hit.item.kind === "likert" ? 1 : 0;
  if (v < min || v > max) return { ok: false, error: "Pick an answer first.", status: 400 };
  return { ok: true, value: { item_id: hit.item.id, program: hit.program, module: hit.module, value: v } };
}
