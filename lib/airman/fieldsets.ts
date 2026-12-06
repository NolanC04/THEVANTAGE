import "server-only";
import { store } from "./store";
import { moduleRow, openSessions } from "./data";
import { fieldSetLineups, lineupOf, type SessionLike } from "./cycle";
import type { LineupContent } from "./program";
import type { Profile } from "./auth";

export interface FieldSet {
  id: string; user_id: string; class_id: string | null; lineup: number; reflection: string[]; action_post: string;
  nolan_only: boolean; standby: boolean; submitted_at: string;
}
export interface PeerReply { id: string; field_set_id: string; author_id: string; did: string; worked: string; question: string; at: string }

/** The lineup's content lives on its Phase 1 module (modules k, k+8, k+16 → module k). */
export async function lineupContent(k: number): Promise<LineupContent | null> {
  return (await moduleRow(lineupOf(k)))?.content.lineup ?? null;
}

/** Lineups whose field set is open for this member: the lineup's class was joined and has closed. */
export async function openFieldSets(p: Profile) {
  const db = store();
  const [sessions, joins] = await Promise.all([
    db.list<SessionLike>("class_sessions"),
    db.list<{ class_session_id: string }>("class_joins", { user_id: p.id }),
  ]);
  return fieldSetLineups(sessions, new Set(joins.map((j) => j.class_session_id)));
}

/** The member's cohort (class) for a lineup: the class of the session they joined for that lineup. */
export async function cohortFor(p: Profile, k: number) {
  const db = store();
  const [sessions, joins] = await Promise.all([db.list<SessionLike>("class_sessions"), db.list<{ class_session_id: string }>("class_joins", { user_id: p.id })]);
  const ids = new Set(joins.map((j) => j.class_session_id));
  return sessions.find((s) => ids.has(s.id) && lineupOf(Math.min(...s.module_numbers)) === k)?.class_id ?? null;
}

export { openSessions };
