/**
 * The feedback loop: one baseline at onboarding, the same short check after every piece of material,
 * so each learner's shift from baseline can be read module by module and program by program.
 * Shared by The Vantage (tables intake / feedback) and the military segment (airman_intake / airman_feedback);
 * the two never mix (pilot data is research data).
 *
 * SHIFT_ITEMS were approved by Nolan on 6 Dec 2026; change them only with his sign-off, since every
 * before-and-after comparison is measured on them. They stay about what a person does, not what they are
 * (feedback aimed at the task, not the self: Kluger & DeNisi 1996), and never clinical.
 * Reports show group numbers only, and nothing for a module until 5 people have answered.
 */
export const SHIFT_ITEMS = [
  { id: "direction", text: "I know what I'm building toward." },
  { id: "action", text: "When things are uncertain, I still act." },
  { id: "follow", text: "I follow through on what I start." },
  { id: "aware", text: "I understand why I react the way I do." },
  { id: "circle", text: "I have people around me who push me forward." },
] as const;
export const SCALE = [1, 2, 3, 4, 5, 6, 7] as const;
export const SCALE_ANCHORS = ["Not at all true", "Completely true"] as const;
export const MIN_GROUP = 5;

/** Free, validated self-assessments run by the University of Pennsylvania's Positive Psychology Center. */
export const AUTHENTIC_HAPPINESS = {
  url: "https://www.authentichappiness.sas.upenn.edu/testcenter",
  name: "Authentic Happiness questionnaires (University of Pennsylvania)",
  suggested: ["VIA Survey of Character Strengths", "Grit Survey", "Meaning in Life Questionnaire"],
};

export const INTAKE_TEXT = [
  { name: "motivations", label: "What brought you here?", help: "What you want to change, prove or build." },
  { name: "goals", label: "Your goals for the next year", help: "One to three, in your own words." },
  { name: "skills", label: "Skills you already have", help: "Work, trade, sport, anything you're good at." },
  { name: "passions", label: "What you could spend hours on" },
  { name: "experiences", label: "Experiences that shaped you", help: "Only what you want to share." },
] as const;

export interface Intake {
  age: number | null;
  city: string | null;
  state: string | null;
  supervisor_name: string | null;
  supervisor_email: string | null;
  motivations: string | null;
  goals: string | null;
  skills: string | null;
  passions: string | null;
  experiences: string | null;
  personality: string | null;
  ratings: number[];
  at: string;
}
export interface FeedbackRow {
  program_slug: string;
  module_number: number;
  ratings: number[];
  worth: number | null;
  change_text: string | null;
  fix_text: string | null;
  answers?: Record<string, string> | null;
  at: string;
}

const clip = (s: unknown, max: number) => (typeof s === "string" && s.trim() ? s.trim().slice(0, max) : null);

/** Ratings arrive as r_<id> fields or an array; every item is required and must be 1-7. */
export function parseRatings(b: Record<string, unknown>): number[] | string {
  const raw = Array.isArray(b.ratings) ? b.ratings : SHIFT_ITEMS.map((it) => b[`r_${it.id}`]);
  const out = SHIFT_ITEMS.map((_, i) => Number(raw[i]));
  if (out.some((n) => !Number.isInteger(n) || n < 1 || n > 7)) return "Rate every statement from 1 to 7.";
  return out;
}

export function parseIntake(b: Record<string, unknown>): Omit<Intake, "at"> | string {
  const ratings = parseRatings(b);
  if (typeof ratings === "string") return ratings;
  const ageN = b.age === "" || b.age == null ? null : Number(b.age);
  if (ageN != null && (!Number.isInteger(ageN) || ageN < 16 || ageN > 99)) return "Age should be a whole number from 16 to 99, or leave it blank.";
  const se = clip(b.supervisor_email, 200)?.toLowerCase() ?? null;
  if (se && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(se)) return "Check your supervisor's email, or leave it blank.";
  return {
    age: ageN, city: clip(b.city, 80), state: clip(b.state, 40),
    supervisor_name: clip(b.supervisor_name, 120), supervisor_email: se,
    motivations: clip(b.motivations, 1500), goals: clip(b.goals, 1500), skills: clip(b.skills, 1000),
    passions: clip(b.passions, 1000), experiences: clip(b.experiences, 2000), personality: clip(b.personality, 1500),
    ratings,
  };
}

export function parseFeedback(b: Record<string, unknown>): Pick<FeedbackRow, "ratings" | "worth" | "change_text" | "fix_text"> | string {
  const ratings = parseRatings(b);
  if (typeof ratings === "string") return ratings;
  const worth = Number(b.worth);
  if (!Number.isInteger(worth) || worth < 1 || worth > 7) return "Rate how worth your time this was, 1 to 7.";
  return { ratings, worth, change_text: clip(b.change_text, 1000), fix_text: clip(b.fix_text, 1000) };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export interface ModuleImpact {
  program_slug: string;
  module_number: number;
  n: number;
  worth: number | null;
  /** Mean change from each person's own baseline, per item, for people with a baseline. null when n < MIN_GROUP. */
  shift: (number | null)[] | null;
  fixes: string[];
  /** Written survey answers by question id, shuffled and unattributed. Empty when n < MIN_GROUP. */
  answers: Record<string, string[]>;
}

/** Group numbers per module. Below MIN_GROUP responses a module shows only its count. Text is shuffled and unattributed. */
export function impactByModule(baselines: Map<string, number[]>, rows: (FeedbackRow & { who: string })[]): ModuleImpact[] {
  const groups = new Map<string, (FeedbackRow & { who: string })[]>();
  for (const r of rows) {
    const k = `${r.program_slug}#${r.module_number}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()]
    .map((g) => {
      const { program_slug, module_number } = g[0];
      const open = g.length >= MIN_GROUP;
      const withBase = g.filter((r) => baselines.has(r.who));
      return {
        program_slug, module_number, n: g.length,
        worth: open ? mean(g.map((r) => r.worth ?? 0).filter(Boolean)) : null,
        shift: open && withBase.length >= MIN_GROUP
          ? SHIFT_ITEMS.map((_, i) => mean(withBase.map((r) => r.ratings[i] - baselines.get(r.who)![i])))
          : null,
        answers: open ? Object.fromEntries([...new Set(g.flatMap((r) => Object.keys(r.answers ?? {})))].map((id) => [id, g.map((r) => r.answers?.[id]).filter((t): t is string => Boolean(t)).sort(() => Math.random() - 0.5)])) : {},
        fixes: open ? g.map((r) => r.fix_text).filter((t): t is string => Boolean(t)).sort(() => Math.random() - 0.5) : [],
      };
    })
    .sort((a, b) => a.program_slug.localeCompare(b.program_slug) || a.module_number - b.module_number);
}

/** Who's here, in aggregate: counts only, never a row per person. */
export function audience(intakes: Intake[]) {
  const band = (a: number | null) => (a == null ? "Not given" : a < 25 ? "Under 25" : a < 35 ? "25–34" : a < 45 ? "35–44" : "45+");
  const tally = (xs: string[]) => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  return {
    n: intakes.length,
    ages: tally(intakes.map((i) => band(i.age))),
    states: tally(intakes.map((i) => (i.state ?? "Not given").toUpperCase())).slice(0, 8),
    personalityShared: intakes.filter((i) => i.personality).length,
    supervisorGiven: intakes.filter((i) => i.supervisor_email).length,
    baseline: intakes.length >= MIN_GROUP ? SHIFT_ITEMS.map((_, k) => mean(intakes.map((i) => i.ratings[k]))) : null,
  };
}
