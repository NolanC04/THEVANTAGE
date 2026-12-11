import { store } from "@/lib/airman/store";
import { modules } from "@/lib/airman/data";
import { code, phaseOf } from "@/lib/airman/program";
import { ForgeDesk } from "@/components/forge/ForgeDesk";

export const dynamic = "force-dynamic";

/** FORGE for the military segment. Admin-only (the admin layout guards it). */
export default async function ForgeMilitary() {
  const [mods, proposals] = await Promise.all([
    modules(),
    store().list<{ id: string; module_number: number; source: string; status: string; at: string }>("import_proposals", undefined, { column: "at", ascending: false }),
  ]);
  const runs = proposals.filter((p) => p.source.startsWith("FORGE")).slice(0, 12);
  const targets = mods.map((m) => ({ value: String(m.number), label: `${code(m.number)} · ${m.content.title ?? "[NOLAN: title]"}`, group: phaseOf(m.number).name }));
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16, ["--fb-on" as string]: "var(--color-bg, #f4efe4)", ["--fb-inset" as string]: "rgba(31,58,44,.07)" }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>FORGE</h1>
      <p className="help" style={{ margin: 0 }}>
        Develops the AAPEX material from what this segment learns: after-check feedback (group numbers only), progress through each module, your version notes, your direction, and any new information you paste in. FORGE proposes; you decide. Every run with a change lands in Admin as a proposal with a diff. Closing Laws stay yours.
      </p>
      <section className="card"><ForgeDesk endpoint="/api/airman/forge" targets={targets} targetKey="module" queueHref="/airman/admin/material#proposals" queueLabel="Review it in Admin" /></section>
      <section className="card" style={{ display: "grid", gap: 8 }}>
        <span className="k">RECENT FORGE PROPOSALS</span>
        {runs.length === 0 ? <p style={{ margin: 0 }}>None yet.</p> : (
          <table className="table"><thead><tr><th>Module</th><th>What FORGE proposed</th><th>Status</th><th>When</th></tr></thead><tbody>
            {runs.map((r) => <tr key={r.id}><td>{code(r.module_number)}</td><td>{r.source.replace(/^FORGE · /, "")}</td><td>{r.status}</td><td>{new Date(r.at).toLocaleDateString()}</td></tr>)}
          </tbody></table>
        )}
      </section>
    </main>
  );
}
