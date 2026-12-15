import type { ModuleVideo } from "@/lib/video";

// AAPEX structure: 24 modules, 3 phases of 8, 8 pilot sessions (session k = modules k, k+8, k+16).
export const PHASES = [
  { key: "shield", n: 1, name: "Resilient Foundations", emblem: "Reflect", light: "dawn" },
  { key: "sword", n: 2, name: "Efficacy Impacts", emblem: "Reveal", light: "midday" },
  { key: "star", n: 3, name: "Polymathy Application", emblem: "Resolve", light: "dusk" },
] as const;
export type PhaseKey = (typeof PHASES)[number]["key"];
export const phaseOf = (n: number) => PHASES[Math.floor((n - 1) / 8)];
export const sessionOf = (n: number) => ((n - 1) % 8) + 1;
export const trio = (k: number) => [k, k + 8, k + 16];
export const SCENES = ["Well", "Aqueduct", "Stained glass", "Bridge", "Ship", "Hearth", "Scriptorium", "Temple"];
export const code = (n: number) => `M${String(n).padStart(2, "0")}`;
export const FIVE_CS = ["Character", "Competence", "Capability", "Cohesion", "Capacity"] as const;

/**
 * The default 13-slide module map (approved design), with Operating Model v1.0 (5 Dec 2026):
 * slide 4 is the First Call (commit to dilemma 1 before any teaching), slide 7 carries the module's
 * framework and dilemmas 2-5, and slide 9 adds the three-question check from memory.
 */
export type Activity = null | "first_call" | "dilemmas" | "roleplay" | "bridge" | "unveil" | "remix" | "gene" | "seal" | "interlude";
export const SLIDE_MAP: { n: number; screen: string; activity: Activity }[] = [
  { n: 1, screen: "Hook", activity: null },
  { n: 2, screen: "Hook", activity: null },
  { n: 3, screen: "Expose", activity: null },
  { n: 4, screen: "First call", activity: "first_call" },
  { n: 5, screen: "Verse", activity: null },
  { n: 6, screen: "Verse", activity: null },
  { n: 7, screen: "Framework", activity: "dilemmas" },
  { n: 8, screen: "Bridge", activity: "bridge" },
  { n: 9, screen: "Unveil", activity: "unveil" },
  { n: 10, screen: "Remix", activity: "remix" },
  { n: 11, screen: "GENE Outro", activity: "gene" },
  { n: 12, screen: "Almanac", activity: "seal" },
  { n: 13, screen: "Interlude", activity: "interlude" },
];
export const BRIDGE_SLIDE = 8;

export interface ModuleContent {
  title?: string;
  arc?: string;
  dlo?: string;
  method?: string;
  materials?: string;
  focus_skill?: string;
  unit_outcome?: string;
  daily_rep?: string;
  facilitator_opener?: string; // facilitator-only
  hook?: string;
  learn_md?: string;
  fieldwork?: string;
  prompts?: string[];
  reflect_prompt?: string; // the Bridge question
  debrief?: string[];
  summary?: string[];
  science?: string;
  selfdebrief?: string[];
  quote?: string;
  scene?: string;
  reads?: string;
  quick_check?: { question: string; options: string[] };
  roleplay?: { persona: string; hook: string; beats: string[]; resolution: string };
  closing_draft?: string; // compendium DRAFT: never shown to learners
  // Operating Model v1.0 (5 Dec 2026)
  dilemmas?: Dilemma[]; // five per module; dilemma 1 is the First Call
  framework?: Framework;
  check?: string[]; // three written questions, answered from memory
  recall_prompt?: string; // this module's recall rep (day 2, 7 or 21 by phase)
  lineup?: LineupContent; // carried on the lineup's Phase 1 module only
  booklet?: Booklet; // the written source behind the videos (content/aapex/booklets.json)
  video?: ModuleVideo; // the teaching video (the verse), recorded by Nolan; unlisted YouTube or an MP4
}

export interface Dilemma { scenario: string; options: string[]; tension: string }
export interface Framework {
  name: string;
  kind: "sort" | "map" | "scale" | "sequence";
  instruction: string;
  zones?: string[];
  axes?: string[];
  scale?: string[];
  levers?: string[];
  steps?: string[];
  items?: string[];
  items_prompt?: string;
  reveal: string;
}
export type BookletCheckKind = "choice" | "written" | "oral" | "sort" | "artifact";
export interface BookletCheck { kind: BookletCheckKind; prompt: string; options?: string[]; answer?: number; note?: string }
export interface BookletChapter {
  title: string;
  paragraphs: string[];
  list?: string[];
  after?: string[];
  exercise?: { title: string; lead?: string; steps: string[]; note?: string };
  check?: BookletCheck;
}
export interface Booklet { objective?: string; chapters: BookletChapter[]; closing_law?: string; sources: string[] }
export interface LineupContent {
  name: string;
  hook: string;
  name_status: "approved" | "draft";
  field_set: { situation: string; action: string; reflection: string[]; action_post: string };
}

export interface ModuleRow {
  id: string;
  number: number;
  phase: PhaseKey;
  session: number;
  content: ModuleContent;
  image_url: string | null; // seeded from docs/design/pilot-app/data.js (scripts/module-images.mjs)
  version: number;
  status: "draft" | "published";
  closing_law_id: string | null;
  updated_at: string;
}

/** Fields learners may receive. Facilitator opener and the closing draft never leave the server for learners. */
export const LEARNER_FIELDS: (keyof ModuleContent)[] = ["title", "arc", "dlo", "hook", "learn_md", "fieldwork", "prompts", "reflect_prompt", "summary", "quote", "scene", "reads", "quick_check", "roleplay", "daily_rep", "focus_skill", "dilemmas", "framework", "check", "recall_prompt", "lineup", "booklet", "video"];
export const gap = (what: string) => `[NOLAN: ${what}]`;
