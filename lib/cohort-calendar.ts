import "server-only";
import { store } from "./store";
import type { Cohort } from "./types";

export type Track = "military" | "civilian";
export interface CalendarEntry { month: string; label: string; track: Track; href: string; date?: string | null }

/**
 * The military and veterans cohorts are free and run in their own segment. Dates mirror the
 * booked lineup evenings on Nolan's calendar (read 25 Dec 2026): two groups per lineup.
 */
const DATES = [
  ["2027-03-09", "2027-03-18"],
  ["2027-04-20", "2027-04-29"],
  ["2027-06-01", "2027-06-10"],
  ["2027-07-13", "2027-07-22"],
  ["2027-08-17", "2027-08-26"],
  ["2027-09-21", "2027-09-30"],
  ["2027-10-26", "2027-11-04"],
  ["2027-11-30", "2027-12-09"],
];
const MILITARY: CalendarEntry[] = DATES.flatMap((pair, i) =>
  pair.map((date, g) => ({ month: date.slice(0, 7), label: `Lineup ${i + 1} · Group ${"AB"[g]}`, track: "military" as const, href: "/airman/apply", date })),
);

export const ymd = /^\d{4}-\d{2}-\d{2}$/;

/** Twelve months from this one, as "YYYY-MM". */
export function monthsAhead(from = new Date(), n = 12): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

/** Civilian cohorts come from the cohorts table (set on /admin); military from the list above. */
export async function calendarEntries(): Promise<CalendarEntry[]> {
  const rows = await store().list<Cohort>("cohorts");
  const civilian = rows
    .filter((c) => c.starts_on && ymd.test(c.starts_on))
    .map<CalendarEntry>((c) => ({ month: c.starts_on!.slice(0, 7), label: c.name, track: "civilian", href: "/launchpad#apply", date: c.starts_on }));
  return [...MILITARY, ...civilian].sort((a, b) => (a.date ?? a.month).localeCompare(b.date ?? b.month));
}
