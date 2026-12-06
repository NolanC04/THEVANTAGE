// Operating Model v1.0 (5 Dec 2026): the lineup cycle between sessions. Pure logic, no I/O, so it is tested directly.
// Source of truth for the rules: "AAPEX Operating Model v1.0" doc (https://claude.ai/artifact/V8akcPerChvfXA3nfTCFL7).
import { trio } from "./program";

/** Lineup k covers modules k, k+8, k+16 (same as sessionOf). */
export const lineupOf = (n: number) => ((n - 1) % 8) + 1;

/** Recall reps: the lineup's Phase 1 module on day 2, Phase 2 on day 7, Phase 3 on day 21. */
export const RECALL_DAYS = [2, 7, 21] as const;
export const recallDayOf = (n: number) => RECALL_DAYS[Math.floor((n - 1) / 8)];
export const isRecallDay = (d: number) => (RECALL_DAYS as readonly number[]).includes(d);
const DAY = 86_400_000;

export interface SealedEntry { n: number; sealed_at: string; reviewed: number[] }
/** Recall reps due now: one per sealed module, on its phase's day after sealing. */
export function recallDue(entries: SealedEntry[], now: number) {
  return entries
    .map((e) => ({ n: e.n, d: recallDayOf(e.n), due: Date.parse(e.sealed_at) + recallDayOf(e.n) * DAY, done: e.reviewed.includes(recallDayOf(e.n)) }))
    .filter((r) => !r.done && now >= r.due)
    .sort((a, b) => a.due - b.due);
}

/** Plain count of reps recorded (recall reps + daily reps). It only goes up; nothing is rewarded or lost. */
export const repsRecorded = (reviews: number, dailyReps: number) => reviews + dailyReps;

export interface SessionLike { id: string; module_numbers: number[]; closed_at: string | null; class_id: string | null }
/** Lineups whose class the member joined and that have closed: their field sets are open. */
export function fieldSetLineups(sessions: SessionLike[], joinedSessionIds: Set<string>) {
  const out = new Set<number>();
  for (const s of sessions) {
    if (!s.closed_at || !joinedSessionIds.has(s.id)) continue;
    const ns = [...s.module_numbers].sort((a, b) => a - b);
    const k = lineupOf(ns[0] ?? 0);
    if (ns.length && JSON.stringify(trio(k)) === JSON.stringify(ns)) out.add(k);
  }
  return [...out].sort((a, b) => a - b);
}

/** Peer feedback assignment: posts in a ring; each author replies to the next two, so every post gets two replies. */
export function peerTargets(postAuthorIds: string[], me: string, k = 2) {
  const ring = [...new Set(postAuthorIds)].sort();
  const i = ring.indexOf(me);
  if (i < 0 || ring.length < 2) return [];
  return Array.from({ length: Math.min(k, ring.length - 1) }, (_, j) => ring[(i + j + 1) % ring.length]);
}

/** One standby pass per member per calendar year. */
export const standbyUsed = (sets: { standby: boolean; submitted_at: string }[], year: number) =>
  sets.some((s) => s.standby && new Date(s.submitted_at).getUTCFullYear() === year);

/** Early warning: two missed touches in a row (oldest first). The response is a personal check-in, never automated. */
export function missedInARow(touches: { due: number; done: boolean }[], now: number) {
  let run = 0;
  for (const t of [...touches].filter((t) => t.due <= now).sort((a, b) => a.due - b.due)) run = t.done ? 0 : run + 1;
  return run;
}
export const needsCheckIn = (touches: { due: number; done: boolean }[], now: number) => missedInARow(touches, now) >= 2;

/** Huddles: five Airmen each, split in a stable order so groups don't reshuffle between visits. */
export function huddles<T extends { id: string }>(members: T[], size = 5) {
  const sorted = [...members].sort((a, b) => a.id.localeCompare(b.id));
  const groups: T[][] = [];
  const count = Math.max(1, Math.round(sorted.length / size));
  sorted.forEach((m, i) => (groups[i % count] ??= []).push(m));
  return groups;
}

export interface Week0 { signedIn: boolean; agreement: boolean; t0: boolean; cohort: boolean }
export const WEEK0_ITEMS: [keyof Week0, string][] = [
  ["signedIn", "Signed in with your cohort code"],
  ["cohort", "In your cohort"],
  ["agreement", "Involvement agreement signed"],
  ["t0", "T-0 check-in done"],
];
export const week0Done = (w: Week0) => WEEK0_ITEMS.every(([k]) => w[k]);
