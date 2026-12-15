import { createHash, randomBytes } from "crypto";

/**
 * Verification Engine (Operating Model v1.0 measurement design).
 * Pure helpers only, so the schedule and the reporting rules can be tested without a database.
 */

/** 2027 lineup dates (Group A Tuesday, Group B Thursday), from the 2027 Cohort Plan as recorded in the business catalogue. */
export const LINEUP_DATES_2027: { lineup: number; a: string; b: string }[] = [
  { lineup: 1, a: "2027-03-09", b: "2027-03-18" },
  { lineup: 2, a: "2027-04-20", b: "2027-04-29" },
  { lineup: 3, a: "2027-06-08", b: "2027-06-10" },
  { lineup: 4, a: "2027-07-13", b: "2027-07-22" },
  { lineup: 5, a: "2027-08-17", b: "2027-08-26" },
  { lineup: 6, a: "2027-09-21", b: "2027-09-30" },
  { lineup: 7, a: "2027-10-26", b: "2027-11-04" },
  { lineup: 8, a: "2027-11-30", b: "2027-12-09" },
];

/** How long a wave stays open. A default for Nolan to confirm; it is not in the cohort plan. */
export const WINDOW_DAYS = 14;

export type SupervisorWave = "S0" | "S1" | "S4" | "S8";
export const SUPERVISOR_WAVES: [SupervisorWave, string][] = [
  ["S0", "Before Lineup 1"],
  ["S1", "After Lineup 1"],
  ["S4", "After Lineup 4"],
  ["S8", "After Lineup 8"],
];

/**
 * The supervisor rating items. Empty until Nolan approves the wording (the Supervisor Observation Report
 * in Drive is the intended source). While empty, every supervisor link shows "not open yet" and accepts nothing.
 */
export const SUPERVISOR_ITEMS: string[] = [];
export const SUPERVISOR_SCALE: [number, string][] = [[1, "Rarely"], [2, "Sometimes"], [3, "Often"], [4, "Usually"], [5, "Almost always"]];
export const SUPERVISOR_SCALE_STATUS = "[NOLAN: confirm the 1–5 anchors]";

const day = 86_400_000;
const at = (iso: string) => new Date(`${iso}T00:00:00Z`).getTime();
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export interface WaveWindow { wave: string; label: string; who: "learners + comparison" | "supervisors"; opens: string; closes: string }

/** Every measurement window for the year, in date order. Learner waves T0–T3; supervisor waves S0–S8. */
export function waveSchedule(dates = LINEUP_DATES_2027, windowDays = WINDOW_DAYS): WaveWindow[] {
  const L = (n: number) => dates.find((d) => d.lineup === n)!;
  const before = (n: number) => ({ opens: iso(at(L(n).a) - windowDays * day), closes: iso(at(L(n).a) - day) });
  const after = (n: number) => ({ opens: iso(at(L(n).b) + day), closes: iso(at(L(n).b) + windowDays * day) });
  const rows: WaveWindow[] = [
    { wave: "T0", label: "Baseline (Week 0)", who: "learners + comparison", ...before(1) },
    { wave: "S0", label: "Supervisor, before Lineup 1", who: "supervisors", ...before(1) },
    { wave: "S1", label: "Supervisor, after Lineup 1", who: "supervisors", ...after(1) },
    { wave: "T1", label: "Midpoint, after Lineup 4", who: "learners + comparison", ...after(4) },
    { wave: "S4", label: "Supervisor, after Lineup 4", who: "supervisors", ...after(4) },
    { wave: "T2", label: "Completion, after Lineup 8", who: "learners + comparison", ...after(8) },
    { wave: "S8", label: "Supervisor, after Lineup 8", who: "supervisors", ...after(8) },
    { wave: "T3", label: "Follow-up, 60–90 days after", who: "learners + comparison", opens: iso(at(L(8).b) + 60 * day), closes: iso(at(L(8).b) + 90 * day) },
  ];
  return rows.sort((x, y) => x.opens.localeCompare(y.opens) || x.wave.localeCompare(y.wave));
}

export function windowOf(wave: string, today = new Date()): { state: "upcoming" | "open" | "closed"; w: WaveWindow } | null {
  const w = waveSchedule().find((x) => x.wave === wave);
  if (!w) return null;
  const t = iso(today.getTime());
  return { w, state: t < w.opens ? "upcoming" : t > w.closes ? "closed" : "open" };
}

/** Link tokens: the raw token goes in the URL once; only its hash is stored. */
export function newToken() {
  const raw = randomBytes(24).toString("base64url");
  return { raw, hash: hashToken(raw) };
}
export const hashToken = (raw: string) => createHash("sha256").update(raw).digest("hex");
export const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

/** Validates one supervisor submission against the current item list. */
export function cleanRating(items: string[], input: unknown): number[] {
  if (!items.length) throw new Error("Supervisor items are not approved yet.");
  const arr = Array.isArray(input) ? input : [];
  if (arr.length !== items.length) throw new Error("Answer every item.");
  const max = SUPERVISOR_SCALE.length;
  return arr.map((v) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > max) throw new Error("Answer every item.");
    return n;
  });
}

/** Group means per wave, only where at least `threshold` supervisors answered. Smaller groups show n only. */
export function supervisorMeans(rows: { wave: string; responses: number[] }[], itemCount: number, threshold: number) {
  return SUPERVISOR_WAVES.map(([wave, label]) => {
    const r = rows.filter((x) => x.wave === wave && Array.isArray(x.responses) && x.responses.length === itemCount);
    if (r.length < threshold || !itemCount) return { wave, label, n: r.length, means: null as number[] | null };
    const means = Array.from({ length: itemCount }, (_, i) => +(r.reduce((s, x) => s + x.responses[i], 0) / r.length).toFixed(2));
    return { wave, label, n: r.length, means };
  });
}
