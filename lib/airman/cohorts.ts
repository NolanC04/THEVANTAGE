import "server-only";
import { store } from "./store";
import { PASSPHRASE } from "./cohort-rules";

/** No cohort takes more than this many members. */
export const COHORT_CAP = 30;

export async function cohortFull(classId: string) {
  const rows = await store().list<{ role?: string }>("class_members", { class_id: classId });
  return rows.filter((r) => r.role !== "comparison").length >= COHORT_CAP;
}

/** A cohort code is the cohort's public label: letters, digits and dashes, 4 to 12 characters. */
export const COHORT_CODE = PASSPHRASE;

export const normalizeCode = (raw: string | undefined | null) => (raw ?? "").trim().toUpperCase().slice(0, 12);

interface Invite { id: string; code: string; class_id: string | null; active: boolean }

/** The cohort a code opens, or null. Only active codes tied to a class are cohort codes. */
export async function cohortForCode(raw: string | undefined | null): Promise<{ code: string; classId: string; name: string | null } | null> {
  const code = normalizeCode(raw);
  if (!COHORT_CODE.test(code)) return null;
  const db = store();
  const inv = await db.get<Invite>("invites", { code, active: true });
  if (!inv?.class_id) return null;
  const c = await db.get<{ id: string; name: string | null }>("classes", { id: inv.class_id });
  return c ? { code, classId: c.id, name: c.name } : null;
}

/** Adds a member to a cohort once. Used when a returning member enters a new cohort's code. */
export async function addToCohort(userId: string, classId: string) {
  const db = store();
  if (await db.get("class_members", { class_id: classId, user_id: userId })) return false;
  if (await cohortFull(classId)) return false;
  try {
    await db.insert("class_members", { class_id: classId, user_id: userId, role: "cohort" });
  } catch (e) {
    // A concurrent request already added them (unique index on class_id, user_id).
    if (/duplicate|unique/i.test((e as Error).message)) return false;
    throw e;
  }
  return true;
}

/** The cohorts a member belongs to, newest first. */
export async function cohortsOf(userId: string) {
  const db = store();
  const rows = await db.list<{ class_id: string }>("class_members", { user_id: userId });
  const classes = await Promise.all(rows.map((r) => db.get<{ id: string; name: string | null; created_at: string }>("classes", { id: r.class_id })));
  return classes.filter((c): c is { id: string; name: string | null; created_at: string } => Boolean(c)).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
