import { store } from "@/lib/airman/store";
import { Form } from "@/components/airman/Form";

/** Group A → Group B versions: log friction the night of Group A, fix before Group B, keep the dated note. */
export default async function Versions() {
  const notes = await store().list<{ id: string; lineup: number; group_name: string; version: string; what: string; why: string | null; at: string }>("version_notes", undefined, { column: "at", ascending: false });
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <section className="card"><span className="k">LOG A VERSION</span>
        <p className="help" style={{ margin: 0 }}>The night of each Group A session: which dilemma split the room, where timing slipped, what confused people. Fix it before Group B.</p>
        <Form endpoint="/api/airman/version-notes" reload submit="Save version note" fields={[
          { name: "lineup", label: "Lineup", type: "select", options: Array.from({ length: 8 }, (_, i) => [String(i + 1), `Lineup ${i + 1}`] as [string, string]) },
          { name: "group_name", label: "After which group", type: "select", options: [["A", "Group A"], ["B", "Group B"]] },
          { name: "version", label: "Version (e.g. 1.1)", required: true },
          { name: "what", label: "What changed", type: "textarea", rows: 3, required: true },
          { name: "why", label: "Why, and who it affected", type: "textarea", rows: 2 },
        ]} />
      </section>
      <section className="card"><span className="k">CHANGE LOG</span>
        <table className="table"><thead><tr><th>Date</th><th>Version</th><th>Lineup</th><th>What changed</th><th>Why</th></tr></thead><tbody>
          {notes.map((n) => <tr key={n.id}><td>{new Date(n.at).toLocaleDateString()}</td><td>{n.version}</td><td>{n.lineup} · after {n.group_name}</td><td>{n.what}</td><td>{n.why ?? "—"}</td></tr>)}
        </tbody></table>
        {!notes.length && <p className="help">No versions logged yet. The first comes after Lineup 1, Group A.</p>}
      </section>
    </main>
  );
}
