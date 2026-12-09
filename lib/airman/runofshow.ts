import { trio, code, PHASES } from "./program";

/**
 * One evening of a lineup: 1700-2100, four hours (240 minutes).
 * Each module's full play-by-play is 72 minutes, 30% of the evening, all interactive (Nolan, 9 Dec 2026);
 * the three modules take 216 minutes and check-in, two breaks and the close share the other 24.
 * Times are DRAFT until Nolan confirms them.
 */
export type Part = "checkin" | "lesson" | "check" | "booklet" | "scenario" | "almanac" | "break" | "close";
export interface Step { i: number; t: string; min: number; part: Part; module: number | null; label: string; learner: string; cue: string }

export const EVENING_MIN = 240;
export const MODULE_MIN = 72;

const PARTS: { part: Part; min: number; label: string; learner: string; cue: string }[] = [
  { part: "lesson", min: 18, label: "Lesson", learner: "Follow along. The hook stays on the board.", cue: "Teach the principle, then one story that proves it. Say the hook three times. Stop twice for a 60-second turn-and-tell." },
  { part: "check", min: 8, label: "Check", learner: "Answer the check before anyone talks.", cue: "Primer, then the check. Show the split, have two people defend opposite answers, reteach whatever most people missed." },
  { part: "booklet", min: 12, label: "Booklet", learner: "Open the booklet to this module. Mark one line you doubt.", cue: "Primer, then quiet reading. Collect two doubted lines out loud. They feed the scenario." },
  { part: "scenario", min: 20, label: "Scenario", learner: "Make the call, then defend it out loud.", cue: "Two scenarios, ten minutes each: primer, everyone commits on their phone, groups of three argue it, one voice per group defends. Push on the reasoning, not the answer." },
  { part: "almanac", min: 14, label: "Almanac", learner: "Write your Almanac entry. Only you can open it.", cue: "Primer, then silence in the room until time. Closing law when the timer ends." },
];
const FRAME = { checkin: 6, break: 6, close: 6 };

const hhmm = (m: number) => `${String(17 + Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}`;

export function runOfShow(lineup: number): Step[] {
  const mods = trio(lineup);
  let at = 0;
  const push = (out: Omit<Step, "i" | "t">[], s: Omit<Step, "i" | "t">) => out.push(s);
  const out: Omit<Step, "i" | "t">[] = [];
  push(out, { min: FRAME.checkin, part: "checkin", module: null, label: "Check in", learner: "You're in. Answer the pre-read check from the booklet.", cue: "Greet by name. Start on time." });
  mods.forEach((n, mi) => {
    PARTS.forEach((p) => push(out, { min: p.min, part: p.part, module: n, label: `${code(n)} · ${p.label}`, learner: p.learner, cue: p.cue }));
    if (mi < 2) push(out, { min: FRAME.break, part: "break", module: null, label: "Break", learner: "One line: what stuck? Then put the phone down.", cue: "Restart on the minute." });
  });
  push(out, { min: FRAME.close, part: "close", module: null, label: "Close", learner: "One line each, then pick the dates for your next lineup.", cue: "Hand out the printed booklet. Preview the next lineup." });
  return out.map((s, i) => {
    const t = hhmm(at);
    at += s.min;
    return { ...s, t, i };
  });
}

/** The lineup a session belongs to, from its modules (k, k+8, k+16), or null for an ad-hoc set. */
export function lineupOfSession(modules: number[]): number | null {
  const k = Math.min(...modules);
  return k >= 1 && k <= 8 && trio(k).every((n) => modules.includes(n)) ? k : null;
}
export const phaseName = (n: number) => PHASES[Math.floor((n - 1) / 8)].emblem;
