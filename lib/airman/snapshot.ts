import "server-only";
import { store } from "./store";
import { serviceLabel } from "../service";

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
const tally = <T,>(xs: T[], key: (x: T) => string) => xs.reduce<Record<string, number>>((m, x) => ((m[key(x)] = (m[key(x)] ?? 0) + 1), m), {});

/**
 * Everything the admin "Ask GENE" desk may see: counts and averages across the segment. No names, emails, or
 * entry text (unshared Almanac content never leaves the member), and feedback only where at least 5 responded.
 */
export async function segmentSnapshot() {
  const db = store();
  const [people, classes, members, apps, entries, reads, feedback] = await Promise.all([
    db.list<{ id: string; role: string; removed_at?: string | null }>("profiles"),
    db.list<{ id: string; name: string; lineups?: number[] | null; facilitator_id?: string | null }>("classes"),
    db.list<{ class_id: string; user_id: string; seat?: string | null }>("class_members"),
    db.list<{ status: string; service?: string | null; goal: string | null }>("applications"),
    db.list<{ user_id: string; module_number: number; sealed_at: string | null; shared: boolean }>("module_entries"),
    db.list<{ module_number: number; turn: number; reasoning_grade: number }>("gene_reads").catch(() => []),
    db.list<{ module_number: number; ratings: number[]; worth: number | null }>("feedback").catch(() => []),
  ]);
  const live = people.filter((p) => !p.removed_at);
  const service = (a: { service?: string | null; goal: string | null }) => (a.service ? serviceLabel(a.service) : /^\[([^\]]+)\]/.exec(a.goal ?? "")?.[1] ?? "not given");
  const modules = Array.from({ length: 24 }, (_, i) => {
    const n = i + 1;
    const es = entries.filter((e) => e.module_number === n);
    const fb = feedback.filter((f) => f.module_number === n);
    const g = reads.filter((r) => r.module_number === n && r.turn === 0).map((r) => r.reasoning_grade);
    return {
      module: n,
      started: es.length,
      sealed: es.filter((e) => e.sealed_at).length,
      shared: es.filter((e) => e.shared).length,
      gene_first_read_avg: avg(g),
      gene_reads: g.length,
      feedback: fb.length >= 5 ? { responses: fb.length, avg_rating: avg(fb.flatMap((f) => f.ratings)), avg_worth: avg(fb.map((f) => f.worth).filter((w): w is number => w != null)) } : { responses: fb.length < 5 ? "under 5, withheld" : fb.length },
    };
  });
  return {
    as_of: new Date().toISOString(),
    people: { active: live.length, removed: people.length - live.length, by_role: tally(live, (p) => p.role) },
    cohorts: classes.map((c) => ({
      name: c.name,
      members: members.filter((m) => m.class_id === c.id).length,
      core_seats: members.filter((m) => m.class_id === c.id && m.seat === "core").length,
      lineups: c.lineups ?? [],
      facilitator_assigned: Boolean(c.facilitator_id),
      sealed_modules: entries.filter((e) => e.sealed_at && members.some((m) => m.class_id === c.id && m.user_id === e.user_id)).length,
    })),
    applications: { total: apps.length, by_status: tally(apps, (a) => a.status), by_service: tally(apps, service) },
    modules,
  };
}
