import "server-only";
import { store } from "./store";
import type { Cohort } from "./types";

export type Track = "military" | "civilian";
export interface CalendarEntry { month: string; label: string; track: Track; href: string; date?: string | null }

/**
 * The military and veterans cohorts are free and run in their own segment. Only stated
 * facts go here: the pilot cohort runs in March 2027. Add later military cohorts the same way.
 */
const MILITARY: CalendarEntry[] = [{ month: "2027-03", label: "Military and veterans pilot", track: "military", href: "/airman/apply" }];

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
  return [...MILITARY, ...civilian].sort((a, b) => a.month.localeCompare(b.month));
}
