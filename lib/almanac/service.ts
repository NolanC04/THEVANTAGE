import "server-only";
// The Almanac, server side. Every write that could change a reading calls refresh(), which
// rewrites the reading in the background and reveals it the moment the program is complete.
// Nothing here ever returns another member's rows; admin actions (cohort graduation) trigger
// computation but never read or display a reading.
import { store } from "../store";
import { tracklist } from "../content";
import type { Member, Program, Cohort, Purchase, AlmanacEntry } from "../types";
import { scoreReading, jointReading, type Answer, type Reading } from "./score";
import { isComplete, cohortModuleOpen, modeFor, JOINT_MIN, type Enrollment } from "./completion";

export interface ResponseRow {
  member_id: string;
  program_slug: string;
  module_number: number;
  item_id: string;
  value: number;
  answered_at: string;
}
export interface ReadingRow {
  member_id: string;
  scope: string;
  reading: Reading;
  computed_at: string;
  revealed_at: string | null;
}

async function cohortSeatFor(member: Member, program: Program): Promise<Cohort | null> {
  const paid = (await store().list<Purchase>("purchases", { member_id: member.id, kind: "cohort", status: "paid" })).filter((p) => p.cohort_id);
  for (const p of paid) {
    const c = await store().get<Cohort>("cohorts", { id: p.cohort_id! });
    if (c && c.program_slug === program.slug) return c;
  }
  return null;
}

/** The member's enrollment in a program, created on first open. */
export async function enrollment(member: Member, program: Program): Promise<Enrollment> {
  const db = store();
  const existing = await db.get<Enrollment>("enrollments", { member_id: member.id, program_slug: program.slug });
  if (existing) return existing;
  const seat = await cohortSeatFor(member, program);
  return db.upsert<Enrollment>(
    "enrollments",
    { member_id: member.id, program_slug: program.slug, mode: modeFor(Boolean(seat)), cohort_id: seat?.id ?? null, started_at: new Date().toISOString(), completed_at: null },
    "member_id,program_slug",
  );
}

export async function releasedModules(cohortId: string): Promise<number[]> {
  return (await store().list<{ module_number: number }>("cohort_releases", { cohort_id: cohortId })).map((r) => r.module_number);
}

/** Cohort walk-through: a module opens when the facilitator releases it to the cohort. */
export async function cohortGate(member: Member, program: Program, n: number, admin: boolean): Promise<{ open: true } | { open: false; cohort: Cohort }> {
  if (admin) return { open: true };
  const e = await enrollment(member, program);
  if (e.mode !== "cohort" || !e.cohort_id) return { open: true };
  const cohort = await store().get<Cohort>("cohorts", { id: e.cohort_id });
  if (!cohort || cohort.graduated_at) return { open: true };
  return cohortModuleOpen(await releasedModules(cohort.id), n) ? { open: true } : { open: false, cohort };
}

const toAnswers = (rows: ResponseRow[]): Answer[] => rows.map((r) => ({ item_id: r.item_id, program: r.program_slug, value: r.value }));

/** Rewrites the program's reading; reveals it (and refreshes the joint Almanac) once the program is complete. */
export async function refresh(member: Member, program: Program): Promise<{ revealed: boolean }> {
  const db = store();
  const e = await enrollment(member, program);
  // A revealed program reading is sealed as it stood at completion. Later programs feed the joint Almanac instead.
  const sealedReading = await db.get<ReadingRow>("almanac_readings", { member_id: member.id, scope: program.slug });
  if (sealedReading?.revealed_at) return { revealed: true };
  const [rows, mods, sealedRows] = await Promise.all([
    db.list<ResponseRow>("almanac_responses", { member_id: member.id, program_slug: program.slug }),
    tracklist(program.id),
    db.list<AlmanacEntry>("almanac_entries", { member_id: member.id, program_slug: program.slug }),
  ]);
  const cohort = e.cohort_id ? await db.get<Cohort>("cohorts", { id: e.cohort_id }) : null;
  const complete = isComplete(e, mods.map((m) => m.number), sealedRows.map((s) => s.module_number), Boolean(cohort?.graduated_at));
  const now = new Date().toISOString();
  const revealed_at = complete ? now : null;
  await db.upsert("almanac_readings", { member_id: member.id, scope: program.slug, reading: scoreReading(program.slug, [program.slug], toAnswers(rows)), computed_at: now, revealed_at }, "member_id,scope");
  if (complete && !e.completed_at) await db.update("enrollments", { member_id: member.id, program_slug: program.slug }, { completed_at: now });
  if (complete) await refreshJoint(member);
  return { revealed: Boolean(revealed_at) };
}

/** The joint Almanac: every answer from every completed program, in completion order. */
export async function refreshJoint(member: Member) {
  const db = store();
  const done = (await db.list<Enrollment>("enrollments", { member_id: member.id }))
    .filter((e) => e.completed_at)
    .sort((a, b) => a.completed_at!.localeCompare(b.completed_at!))
    .map((e) => e.program_slug);
  if (done.length < JOINT_MIN) return;
  const rows = await db.list<ResponseRow>("almanac_responses", { member_id: member.id });
  const prior = await db.get<ReadingRow>("almanac_readings", { member_id: member.id, scope: "joint" });
  const now = new Date().toISOString();
  await db.upsert("almanac_readings", { member_id: member.id, scope: "joint", reading: jointReading(done, toAnswers(rows)), computed_at: now, revealed_at: prior?.revealed_at ?? now }, "member_id,scope");
}

/** Graduation: closes the cohort and opens every enrolled member's reading together. */
export async function graduateCohort(cohortId: string) {
  const db = store();
  const now = new Date().toISOString();
  await db.update("cohorts", { id: cohortId }, { graduated_at: now, open: false });
  const cohort = await db.get<Cohort>("cohorts", { id: cohortId });
  const program = cohort ? await db.get<Program>("programs", { slug: cohort.program_slug }) : null;
  if (!program) return 0;
  const enrolled = await db.list<Enrollment>("enrollments", { cohort_id: cohortId });
  for (const e of enrolled) {
    const m = await db.get<Member>("members", { id: e.member_id });
    if (m) await refresh(m, program);
  }
  return enrolled.length;
}

/** The signed-in member's own revealed reading, or null. */
export async function revealedReading(member: Member, scope: string): Promise<ReadingRow | null> {
  const row = await store().get<ReadingRow>("almanac_readings", { member_id: member.id, scope });
  return row?.revealed_at ? row : null;
}

export async function answersFor(member: Member, program: string): Promise<Record<string, number>> {
  const rows = await store().list<ResponseRow>("almanac_responses", { member_id: member.id, program_slug: program });
  return Object.fromEntries(rows.map((r) => [r.item_id, r.value]));
}
