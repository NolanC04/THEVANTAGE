import launchpadJson from "@/content/aapex/launchpad.json";
import bookletsJson from "@/content/aapex/booklets.json";
import lineupsJson from "@/content/aapex/lineups.json";
import p1 from "@/content/aapex/phase1-shield.json";
import p2 from "@/content/aapex/phase2-sword.json";
import p3 from "@/content/aapex/phase3-star.json";
import { runOfShow, type Step } from "./runofshow";
import { trio, code, PHASES } from "./program";

/**
 * Launchpad pages: one learner page per run-of-show step, for every lineup (set of three).
 * Lineup 1 comes from the Launchpad decks Nolan built on 9 Dec 2026 (content/aapex/launchpad.json).
 * Lineups 2–8 have no decks yet, so their pages are assembled from the module's booklet and scenarios,
 * and say so. Facilitator cues and answers to scenarios never reach these pages.
 */

export interface Card { kicker: string; title: string; body: string; cite?: string }
export interface Choice { primer?: string; prompt: string; options: string[]; answer?: number; note?: string }
export interface Scenario { primer?: string; title: string; text: string; options: string[]; plate?: string }
export interface ModulePages {
  phase: string;
  hook: string;
  plate?: string;
  plate_name?: string;
  lesson: { plate?: string; plate_name?: string; cards: Card[] };
  check: Choice | null;
  booklet: { primer?: string; chapters: string[] };
  scenarios: Scenario[];
  almanac: { primer?: string; title: string; lead: string | null; steps: string[]; private: string | null; closing: string[] };
  between: [string, string][];
}
interface LineupPages {
  n: number;
  source: string;
  modules: Record<string, ModulePages>;
  close: { line: string; field_set_lead: string; field_set: [string, string][]; report: string };
  next: { lineup: number; dates: string[]; detail: string } | null;
}

export type Page = Step & { lineup: number; name: string; hook: string; drafted: boolean; mod?: ModulePages; modules: { n: number; title: string; phase: string; t: string }[]; close?: LineupPages["close"]; next?: { lineup: number; name: string; modules: string; dates: string[]; detail: string } | null };

type Bk = { n: number; title: string; hook?: string; objective?: string; chapters: { title: string; paragraphs: string[]; exercise?: { title: string; lead?: string; steps: string[] }; check?: { kind: string; prompt: string; options?: string[]; answer?: number; note?: string } }[]; closing_law?: string };
const BOOKLETS = new Map((bookletsJson as { booklets: Bk[] }).booklets.map((b) => [b.n, b]));
const LINEUPS = (lineupsJson as { lineups: { n: number; name: string; hook: string }[] }).lineups;
type Dilemma = { scenario: string; options: string[] };
const DILEMMAS = new Map(([p1, p2, p3] as unknown as { modules: { n: number; title: string; dilemmas?: Dilemma[] }[] }[]).flatMap((p) => p.modules).map((m) => [m.n, m]));
const AUTHORED = (launchpadJson as unknown as { lineups: Record<string, LineupPages> }).lineups;
const PAINT = "/images/paintings/";
const ROTATE = ["iron-key-on-marble.jpg", "brass-compass-on-stone.jpg", "figure-lit-from-one-side.jpg", "open-book-blank-pages.jpg", "candle-on-stone.jpg", "stone-steps-lit-doorway.jpg"];

const phaseOf = (n: number) => PHASES[Math.floor((n - 1) / 8)];
const clean = (s?: string) => (s && !s.startsWith("[NOLAN") ? s : undefined);

/** Pages for a module without an authored deck: built from its booklet and scenarios. */
function assembled(n: number): ModulePages {
  const b = BOOKLETS.get(n);
  const d = DILEMMAS.get(n);
  const ex = b?.chapters.find((c) => c.exercise)?.exercise;
  const ch = b?.chapters.map((c) => c.check).find((c) => c?.kind === "choice" && c.options);
  return {
    phase: phaseOf(n).emblem,
    hook: b?.hook ?? "",
    plate: `/images/modules/AAPEX_M${String(n).padStart(2, "0")}.png`,
    lesson: { cards: (b?.chapters ?? []).map((c) => ({ kicker: b!.title, title: c.title, body: c.paragraphs[0] ?? "" })) },
    check: ch ? { prompt: ch.prompt, options: ch.options!, answer: ch.answer, note: ch.note } : null,
    booklet: { chapters: (b?.chapters ?? []).map((c) => c.title) },
    scenarios: (d?.dilemmas ?? []).slice(0, 2).map((x, i) => ({ title: `Scenario ${i + 1}`, text: x.scenario, options: x.options, plate: PAINT + ROTATE[(n + i) % ROTATE.length] })),
    almanac: { title: ex?.title ?? `${code(n)} Almanac entry`, lead: ex?.lead ?? null, steps: ex?.steps ?? [], private: null, closing: clean(b?.closing_law) ? [b!.closing_law!] : [] },
    between: [],
  };
}

export function lineupName(k: number) {
  return LINEUPS.find((l) => l.n === k)?.name ?? `Lineup ${k}`;
}

/** Every page of a lineup, in run-of-show order. */
export function launchpadPages(k: number): Page[] {
  const authored = AUTHORED[String(k)];
  const steps = runOfShow(k);
  const mods = trio(k);
  const lu = LINEUPS.find((l) => l.n === k);
  const modules = mods.map((n) => ({ n, title: BOOKLETS.get(n)?.title ?? code(n), phase: phaseOf(n).emblem, t: steps.find((s) => s.module === n)?.t ?? "" }));
  const nextK = k < 8 ? k + 1 : null;
  const next = nextK
    ? {
        lineup: nextK,
        name: lineupName(nextK),
        modules: trio(nextK).map((n) => `${code(n)} ${BOOKLETS.get(n)?.title ?? ""}`).join(" · "),
        dates: authored?.next?.lineup === nextK ? authored.next.dates : ["[NOLAN: dates]"],
        detail: authored?.next?.lineup === nextK ? authored.next.detail : "1700–2100",
      }
    : null;
  let lastModule: number | null = null;
  return steps.map((s) => {
    if (s.module) lastModule = s.module;
    const m = s.module ?? (s.part === "break" ? lastModule : null);
    const mod = m ? (authored?.modules[String(m)] ?? assembled(m)) : undefined;
    return {
      ...s,
      lineup: k,
      name: lu?.name ?? `Lineup ${k}`,
      hook: lu?.hook ?? "",
      drafted: !authored,
      mod,
      modules,
      close: s.part === "close" ? (authored?.close ?? { line: lu?.hook ?? "", field_set_lead: "Pick one moment in the next two weeks. In that moment:", field_set: mods.map((n) => [code(n), BOOKLETS.get(n)?.hook ?? ""] as [string, string]), report: "Report back on Launchpad: what you did, in one to three sentences." }) : undefined,
      next: s.part === "break" || s.part === "close" ? next : undefined,
    };
  });
}

export function launchpadPage(k: number, i: number): Page | null {
  return launchpadPages(k)[i] ?? null;
}
