import "server-only";
import { store } from "./store";
import type { Program, Module, LibraryItem, Cohort, Purchase } from "./types";
import STUDIOLO from "./studiolo-programs.json";

export async function publishedPrograms() {
  return store().list<Program>("programs", { status: "published" }, { column: "release_no" });
}
export async function allPrograms() {
  return store().list<Program>("programs", undefined, { column: "release_no" });
}
export async function programBySlug(slug: string) {
  return store().get<Program>("programs", { slug });
}
export async function programById(id: string) {
  return store().get<Program>("programs", { id });
}
export async function tracklist(programId: string, includeDrafts = false) {
  const rows = await store().list<Module>("modules", includeDrafts ? { program_id: programId } : { program_id: programId, status: "published" }, { column: "number" });
  return rows;
}
export async function moduleOf(programId: string, number: number) {
  return store().get<Module>("modules", { program_id: programId, number });
}
export async function publishedLibrary() {
  return store().list<LibraryItem>("library_items", { status: "published" }, { column: "published_at", ascending: false });
}
export async function libraryItem(slug: string) {
  return store().get<LibraryItem>("library_items", { slug });
}
export async function currentCohort() {
  const rows = await store().list<Cohort>("cohorts", { open: true });
  return rows[0] ?? null;
}
export async function seatsTaken(cohortId: string) {
  return store().count("purchases", { kind: "cohort", cohort_id: cohortId, status: "paid" });
}
export async function purchasesOf(memberId: string) {
  return store().list<Purchase>("purchases", { member_id: memberId }, { column: "created_at", ascending: false });
}

/** What a circuit card needs: the album, and every track's title and outcome line (no lesson bodies). */
export interface CircuitCard {
  slug: string; word: string; family: string | null; thesis: string | null; pain_line: string | null; tagline: string | null;
  cover_url: string | null; cover_alt: string | null; state: "out" | "preorder";
  /** Station number: the program's place in the Studiolo catalogue (null for the flagship). */
  station: number | null;
  tracks: { number: number; title: string; aim: string | null }[];
}

const STATIONS = new Map(STUDIOLO.map((sp, i) => [sp.slug, i + 1]));
/** A program's station number, from its place in the Studiolo catalogue. */
export const stationOf = (slug: string): number | null => STATIONS.get(slug) ?? null;

/** Albums on the /programs circuit: published albums (out now) and albums open for preorder. Drafts never appear. */
export async function circuitPrograms(): Promise<CircuitCard[]> {
  const db = store();
  const all = await db.list<Program>("programs", undefined, { column: "word" });
  const shown = all.filter((p) => p.status === "published" || p.preorder_open);
  const allMods = shown.length ? await db.list<Module>("modules", undefined, { column: "number" }) : [];
  const cards = shown.map((p) => {
      const mods = allMods.filter((m) => m.program_id === p.id);
      return {
        slug: p.slug, word: p.word, family: p.family, thesis: p.thesis, pain_line: p.pain_line, tagline: p.tagline,
        cover_url: p.cover_url, cover_alt: p.cover_alt, state: p.status === "published" ? ("out" as const) : ("preorder" as const),
        station: stationOf(p.slug),
        tracks: mods.map((m) => ({ number: m.number, title: m.title, aim: m.aim ?? null })),
      };
    });
  // Flagship first, then by family order, then alphabetically.
  const FAM = ["The Self", "The Mind", "The Engine", "The Structure", "The Legacy"];
  return cards.sort((a, b) => (a.family === null ? -1 : b.family === null ? 1 : FAM.indexOf(a.family) - FAM.indexOf(b.family) || a.word.localeCompare(b.word)));
}
