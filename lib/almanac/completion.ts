// When does a program's Almanac open? Pure, so tests can run it.
//
// Self-paced (the Library): when every published module of the program is sealed.
// Cohort (walk-through): modules open as the cohort reaches them, and every member's reading
// opens together when the cohort graduates. A member who missed items still gets a reading;
// sections without enough answers say so instead of guessing.

export type Mode = "self_paced" | "cohort";

export interface Enrollment {
  member_id: string;
  program_slug: string;
  mode: Mode;
  cohort_id: string | null;
  started_at: string;
  completed_at: string | null;
}

export function isComplete(e: Pick<Enrollment, "mode">, published: number[], sealed: number[], graduated: boolean): boolean {
  if (e.mode === "cohort") return graduated;
  return published.length > 0 && published.every((n) => sealed.includes(n));
}

/** In a cohort, a module opens when the facilitator releases it to that cohort. */
export const cohortModuleOpen = (released: number[], n: number) => released.includes(n);

/** The mode a member walks a program in: cohort if they hold a paid seat in that program's open cohort. */
export function modeFor(hasCohortSeat: boolean): Mode {
  return hasCohortSeat ? "cohort" : "self_paced";
}

/** Joint Almanac opens once two programs are complete; with one it would only repeat that program's reading. */
export const JOINT_MIN = 2;
