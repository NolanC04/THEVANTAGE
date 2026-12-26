import SURVEYS from "@/content/aapex/module-surveys.json";
import type { Intake } from "@/lib/feedback";

/** The questions and FAQs that follow a module, on top of the five statements every module shares. */
export interface SurveyQuestion { id: string; label: string; note?: string }
export interface ModuleSurvey { questions: SurveyQuestion[]; faqs: { q: string; a: string }[] }

type Entry = { growth: { id: string; q: string }[]; faqs: { q: string; a: string }[] };

/** The sign-in questions worth asking again, so movement shows in the member's own words. */
const REVISIT = [
  { from: "goals", id: "goals_now", label: "Your goals for the next year: where do they stand now?" },
  { from: "motivations", id: "motivations_now", label: "What brought you here: has it changed?" },
] as const;

export function surveyFor(slug: string, n: number, intake?: Partial<Intake> | null): ModuleSurvey {
  const entry = slug === "aapex" ? (SURVEYS as Record<string, Entry>)[String(n)] : undefined;
  return {
    questions: [
      ...REVISIT.map((r) => ({ id: r.id, label: r.label, note: intake?.[r.from] ? `When you started you wrote: “${intake[r.from]}”` : undefined })),
      ...(entry?.growth ?? []).map((g) => ({ id: g.id, label: g.q })),
      { id: "question", label: "What question do you still have about this module?" },
    ],
    faqs: entry?.faqs ?? [],
  };
}

/** Keeps only answers to questions this module asks. Every one is optional. */
export function parseAnswers(b: Record<string, unknown>, survey: ModuleSurvey): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { id } of survey.questions) {
    const v = b[`q_${id}`];
    if (typeof v === "string" && v.trim()) out[id] = v.trim().slice(0, 1000);
  }
  return out;
}
