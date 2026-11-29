// The Paideia Almanac series. Titles and promises are from The Vantage Master Brief (28 Nov 2026).
// Only built workbooks are "live"; the rest are listed without dates, because none are set.
import type { SeriesEntry, Workbook } from "./types.ts";
import { RARE_VALUE } from "./rare-value.ts";

export const SERIES_NAME = "The Paideia Almanac";

export const SERIES: SeriesEntry[] = [
  { number: 1, slug: "ground-truth", title: "Ground Truth", promise: "Figure out what you're standing on, and build on it.", status: "coming" },
  { number: 2, slug: "course-setting", title: "Course Setting", promise: "Pick goals worth your hours, and build the systems that get you there.", status: "coming" },
  { number: 3, slug: "rare-value", title: "Rare Value", promise: RARE_VALUE.promise, status: "live" },
  { number: 4, slug: "straight-talk", title: "Straight Talk", promise: "Say the hard thing well, and lead the conversation instead of surviving it.", status: "coming" },
  { number: 5, slug: "clear-thinking", title: "Clear Thinking", promise: "Catch your thinking traps, change minds honestly, and think of something new.", status: "coming" },
  { number: 6, slug: "circle-building", title: "Circle Building", promise: "Map who you can call, choose who's close, and build the room you want to be in.", status: "coming" },
  { number: 7, slug: "self-authorship", title: "Self Authorship", promise: "Get quiet, get it on paper, and write the next chapter on purpose.", status: "coming" },
  { number: 8, slug: "built-to-carry", title: "Built to Carry", promise: "Train the body that carries everything else.", status: "coming" },
];

const BUILT: Record<string, Workbook> = { [RARE_VALUE.slug]: RARE_VALUE };

export const workbookBySlug = (slug: string): Workbook | null => BUILT[slug] ?? null;
export const liveWorkbooks = () => SERIES.filter((s) => s.status === "live" && BUILT[s.slug]).map((s) => BUILT[s.slug]);

/** Workbook saves share the Almanac's framework_entries table under this prefix. */
export const WORKBOOK_PREFIX = "workbook:";
export const entryId = (slug: string) => `${WORKBOOK_PREFIX}${slug}`;
export const slugFromEntry = (id: string) => (id.startsWith(WORKBOOK_PREFIX) ? id.slice(WORKBOOK_PREFIX.length) : null);

/** Every field id a workbook accepts, so a save can't carry anything else. */
export function fieldIds(w: Workbook): Set<string> {
  const ids = new Set<string>();
  for (const s of w.steps)
    for (const it of s.items) {
      switch (it.type) {
        case "text": ids.add(it.id); break;
        case "scores": case "pairs": case "stack":
          for (let r = 1; r <= it.rows; r++) it.cols.forEach((_, i) => ids.add(`${it.id}_${r}_${i}`));
          break;
        case "ifthen":
          for (let r = 1; r <= it.rows; r++) { ids.add(`${it.id}_${r}_if`); ids.add(`${it.id}_${r}_then`); }
          break;
        case "list":
          for (let r = 1; r <= it.rows; r++) ids.add(`${it.id}_${r}`);
          break;
        case "sentence":
          it.parts.forEach((_, i) => ids.add(`${it.id}_${i}`));
          break;
        case "traps":
          it.traps.forEach((_, i) => { ids.add(`${it.id}_${i + 1}_tick`); ids.add(`${it.id}_${i + 1}_where`); });
          break;
        case "grid":
          for (const row of it.rows) for (const col of it.cols) ids.add(`${it.id}_${row.toLowerCase()}_${col.toLowerCase()}`);
          break;
        case "chart": break;
      }
    }
  return ids;
}
