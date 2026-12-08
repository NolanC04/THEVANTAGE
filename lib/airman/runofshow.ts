import { trio, code, PHASES } from "./program";

/** One evening of a lineup: check-in, each module's five parts, two breaks, close. Times are DRAFT until Nolan confirms them. */
export type Part = "checkin" | "lesson" | "check" | "booklet" | "scenario" | "almanac" | "break" | "close";
export interface Step { i: number; t: string; part: Part; module: number | null; label: string; learner: string; cue: string }

const PARTS: { part: Part; label: string; learner: string; cue: string }[] = [
  { part: "lesson", label: "Lesson", learner: "Follow along. The hook stays on the board.", cue: "Teach the principle, then one story that proves it. Say the hook three times." },
  { part: "check", label: "Check", learner: "Answer the check before anyone talks.", cue: "Show the split. Reteach whatever most people missed." },
  { part: "booklet", label: "Booklet", learner: "Open the booklet to this module. Mark one line you doubt.", cue: "Collect two doubted lines. They feed the scenario." },
  { part: "scenario", label: "Scenario", learner: "Make the call, then defend it out loud.", cue: "Push on the reasoning behind each answer, not the answer." },
  { part: "almanac", label: "Almanac", learner: "Write your Almanac entry. Only you can open it.", cue: "Silence in the room until time." },
];
const TIMES = [["1715", "1735", "1740", "1750", "1805"], ["1825", "1845", "1850", "1900", "1915"], ["1935", "1955", "2000", "2010", "2025"]];

export function runOfShow(lineup: number): Step[] {
  const mods = trio(lineup);
  const out: Omit<Step, "i">[] = [{ t: "1700", part: "checkin", module: null, label: "Check in", learner: "You're in. Answer the pre-read check from the booklet.", cue: "Greet by name. Start on time." }];
  mods.forEach((n, mi) => {
    PARTS.forEach((p, pi) => out.push({ t: TIMES[mi][pi], part: p.part, module: n, label: `${code(n)} · ${p.label}`, learner: p.learner, cue: p.cue }));
    if (mi < 2) out.push({ t: mi === 0 ? "1815" : "1925", part: "break", module: null, label: "Break", learner: "One line: what stuck? Then put the phone down.", cue: "Restart on the minute." });
  });
  out.push({ t: "2035", part: "close", module: null, label: "Close", learner: "One line each, then pick the dates for your next lineup.", cue: "Hand out the printed booklet. Preview the next lineup." });
  return out.map((s, i) => ({ ...s, i }));
}

/** The lineup a session belongs to, from its modules (k, k+8, k+16), or null for an ad-hoc set. */
export function lineupOfSession(modules: number[]): number | null {
  const k = Math.min(...modules);
  return k >= 1 && k <= 8 && trio(k).every((n) => modules.includes(n)) ? k : null;
}
export const phaseName = (n: number) => PHASES[Math.floor((n - 1) / 8)].emblem;
