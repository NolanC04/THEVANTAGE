import { segmentSnapshot } from "@/lib/airman/snapshot";
import { code } from "@/lib/airman/program";
import { GeneDesk } from "@/components/airman/GeneDesk";

export const dynamic = "force-dynamic";

/** Ask GENE across the segment. GENE sees the snapshot below and nothing else. */
export default async function AdminGene() {
  const s = await segmentSnapshot();
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Ask GENE</h1>
      <p className="help" style={{ margin: 0 }}>GENE answers from the numbers on this page: people, cohorts, applications, progress, its own first-read grades, and feedback where at least 5 responded. No names, emails or entry text are sent. Its locked prompt is fetched from SIGNETOPS.</p>
      <section className="card"><GeneDesk /></section>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">WHAT GENE SEES · AS OF {new Date(s.as_of).toLocaleString()}</span>
        <p style={{ margin: 0 }}>People: {s.people.active} active, {s.people.removed} removed · {Object.entries(s.people.by_role).map(([r, n]) => `${r} ${n}`).join(", ") || "none"}</p>
        <p style={{ margin: 0 }}>Applications: {s.applications.total} · {Object.entries(s.applications.by_service).map(([r, n]) => `${r} ${n}`).join(", ") || "none"} · {Object.entries(s.applications.by_status).map(([r, n]) => `${r} ${n}`).join(", ")}</p>
        <p style={{ margin: 0 }}>Cohorts: {s.cohorts.length ? s.cohorts.map((c) => `${c.name} (${c.members} members, lineups ${c.lineups.join(",") || "none"}${c.facilitator_assigned ? "" : ", no facilitator"})`).join("; ") : "none"}</p>
        <div style={{ overflowX: "auto" }}>
          <table className="table"><thead><tr><th>Module</th><th>Started</th><th>Sealed</th><th>Shared</th><th>GENE first read avg</th><th>Feedback</th></tr></thead><tbody>
            {s.modules.map((m) => <tr key={m.module}><td>{code(m.module)}</td><td>{m.started}</td><td>{m.sealed}</td><td>{m.shared}</td><td>{m.gene_first_read_avg ?? "—"}{m.gene_reads ? ` (${m.gene_reads})` : ""}</td><td>{"avg_rating" in m.feedback ? `${m.feedback.responses} · ${m.feedback.avg_rating ?? "—"}` : "under 5"}</td></tr>)}
          </tbody></table>
        </div>
      </section>
    </main>
  );
}
