import { store } from "@/lib/airman/store";
import { code } from "@/lib/airman/program";
import type { Profile } from "@/lib/airman/auth";

type Entry = { id: string; user_id: string; module_number: number; bridge: string; remix?: string | null; gene: { q: string; a: string | null }[] | null; commitment_when: string | null; commitment_will: string | null; shared: boolean; sealed_at: string | null };

/**
 * Submissions and Almanacs. The Almanac is private to its owner: admins see full text only where the member chose
 * to share an entry; for everything else, progress counts (sealed or not), never content.
 */
export default async function AdminSubmissions({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const { cohort } = await searchParams;
  const db = store();
  const [all, people, classes, members] = await Promise.all([
    db.list<Entry>("module_entries"),
    db.list<Profile>("profiles"),
    db.list<{ id: string; name: string }>("classes"),
    db.list<{ class_id: string; user_id: string }>("class_members"),
  ]);
  const inCohort = cohort ? new Set(members.filter((m) => m.class_id === cohort).map((m) => m.user_id)) : null;
  const scoped = all.filter((e) => !inCohort || inCohort.has(e.user_id));
  // Progress only: who sealed which module. Text of unshared entries is dropped here and never rendered.
  const progress = scoped.map((e) => ({ user_id: e.user_id, n: e.module_number, sealed: Boolean(e.sealed_at) }));
  const shared = scoped.filter((e) => e.shared);
  const who = (id: string) => people.find((p) => p.id === id);
  const label = (id: string) => { const p = who(id); return p ? `${p.display_name ?? p.email} · ${p.anon_id}` : id; };
  const learners = [...new Set(progress.map((x) => x.user_id))];
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Submissions and Almanacs</h1>
      <p className="help" style={{ margin: 0 }}>
        The Almanac stays private to its owner. Full text appears here only for entries the member chose to share; everything else shows as progress.
        [NOLAN: if you want admin access to unshared text, that changes the privacy promise members agreed to. Decide it in the agreement first.]
      </p>
      <form style={{ display: "flex", gap: 8, alignItems: "end" }}>
        <label style={{ display: "grid", gap: 4 }}><span className="k">COHORT</span>
          <select name="cohort" className="in" defaultValue={cohort ?? ""}><option value="">All cohorts</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <button className="btn-ghost" type="submit">Filter</button>
      </form>
      <section className="card" style={{ display: "grid", gap: 8, overflowX: "auto" }}>
        <span className="k">SEALED PROGRESS · {learners.length} MEMBERS</span>
        {learners.length === 0 ? <p style={{ margin: 0 }}>No entries yet.</p> : (
          <table className="table"><thead><tr><th>Member</th>{Array.from({ length: 24 }, (_, i) => <th key={i} style={{ fontSize: 11 }}>{i + 1}</th>)}<th>Sealed</th></tr></thead><tbody>
            {learners.map((u) => {
              const mine = progress.filter((x) => x.user_id === u);
              return (
                <tr key={u}><td style={{ whiteSpace: "nowrap" }}>{label(u)}</td>
                  {Array.from({ length: 24 }, (_, i) => { const x = mine.find((m) => m.n === i + 1); return <td key={i} title={x ? (x.sealed ? "sealed" : "started") : "not started"} style={{ textAlign: "center" }}>{x ? (x.sealed ? "●" : "○") : "·"}</td>; })}
                  <td>{mine.filter((x) => x.sealed).length}/24</td></tr>
              );
            })}
          </tbody></table>
        )}
        <p className="help" style={{ margin: 0 }}>● sealed · ○ started · · not started</p>
      </section>
      <section className="card" style={{ display: "grid", gap: 8 }}>
        <span className="k">SHARED ENTRIES · {shared.length}</span>
        {shared.length === 0 && <p style={{ margin: 0 }}>None shared.</p>}
        {shared.map((e) => (
          <details key={e.id} style={{ borderTop: "1px solid var(--color-rule, var(--color-border))", paddingTop: 8 }}>
            <summary style={{ cursor: "pointer" }}><b>{label(e.user_id)} · {code(e.module_number)}</b>{e.sealed_at ? " · sealed" : ""}</summary>
            <p style={{ margin: "6px 0" }}><b>Bridge:</b> {e.bridge || "—"}</p>
            {e.remix && <p style={{ margin: "6px 0" }}><b>Remix:</b> {e.remix}</p>}
            {(e.gene ?? []).map((g, i) => <p key={i} style={{ margin: "6px 0" }}><b>GENE:</b> {g.q}<br /><b>Answer:</b> {g.a ?? "—"}</p>)}
            {e.commitment_when && <p className="help" style={{ margin: 0 }}>When {e.commitment_when}, I will {e.commitment_will}.</p>}
          </details>
        ))}
      </section>
    </main>
  );
}
