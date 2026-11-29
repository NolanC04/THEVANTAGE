// The Paideia Almanac: a series of free workbooks, one per AAPEX lineup (the same slot from each phase).
// Each one takes a single skill through shield, sword and star. Format follows the series plan in
// The Vantage Master Brief (28 Nov 2026). Field ids match the fillable PDF, so a printed answer and a
// saved answer mean the same thing.

export type WorkbookItem =
  | { type: "text"; id: string; label: string; lines: number }
  | { type: "scores"; id: string; label: string; rows: number; cols: string[]; anchors?: { name: string; levels: [string, string, string] }[] }
  | { type: "chart"; id: string; label: string; quadrants: { tr: string; tl: string; br: string; bl: string }; x: string; y: string; from: string }
  | { type: "pairs"; id: string; label: string; rows: number; cols: string[] }
  | { type: "ifthen"; id: string; label: string; rows: number }
  | { type: "list"; id: string; label: string; rows: number; labels?: string[] }
  | { type: "sentence"; id: string; label: string; parts: string[] }
  | { type: "stack"; id: string; label: string; rows: number; cols: string[] }
  | { type: "traps"; id: string; traps: { name: string; why: string; test: string }[] }
  | { type: "grid"; id: string; rows: string[]; cols: string[]; allowNA?: boolean };

export interface WorkbookStep {
  id: string;
  kicker: string;
  title: string;
  intro: string[];
  items: WorkbookItem[];
  /** cite is empty when no study backs the step; it then renders as a plain note, not as evidence. */
  why: { text: string; cite: string };
  /** The fictional worked example for this step, in the example person's words. */
  example?: string[];
}

export interface Workbook {
  slug: string;
  number: number;
  title: string;
  promise: string;
  /** One line on what the reader walks away with, under the promise. */
  pitch: string;
  definition: string;
  definitionCredit?: string;
  /** Public module names only. The program itself is not named on public pages. */
  skills: string[];
  steps: WorkbookStep[];
  /** A short note from the author: who he is and why the workbook exists. Approved copy only. */
  author?: { name: string; credentials: string; paragraphs: string[] };
  /** One line that keeps value and worth apart. */
  worthNote?: string;
  /** Who the worked example is. Always labeled fictional wherever it shows. */
  examplePerson?: string;
  /** Fillable PDF, served to signed-in members from content/workbooks. */
  pdf?: string;
}

export type SeriesEntry = { number: number; slug: string; title: string; promise: string; status: "live" | "coming" };
