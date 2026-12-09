import { store } from "@/lib/airman/store";
import type { Profile } from "@/lib/airman/auth";
import { lineupName } from "@/lib/airman/launchpad";
import { trio, code } from "@/lib/airman/program";
import { Form, ActionButton } from "@/components/airman/Form";

type Cls = { id: string; name: string; created_at: string; facilitator_id?: string | null; lineups?: number[] | null };

/** Cohorts: members, codes, the facilitator who leads it, and its material set (lineups). */
export default async function AdminCohorts() {
  const db = store();
  const [classes, members, people, invites] = await Promise.all([
    db.list<Cls>("classes", undefined, { column: "created_at", ascending: false }),
    db.list<{ id: string; class_id: string; user_id: string; role: string; seat?: string | null }>("class_members"),
    db.list<Profile>("profiles"),
    db.list<{ id: string; code: string; role: string; class_id: string | null; active: boolean }>("invites", { active: true }),
  ]);
  const live = people.filter((p) => !p.removed_at);
  const who = (id: string) => live.find((p) => p.id === id) ?? people.find((p) => p.id === id);
  const leads = live.filter((p) => p.role === "facilitator" || p.role === "admin");
  const lineupOpts = Array.from({ length: 8 }, (_, i) => i + 1);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Cohorts</h1>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">NEW COHORT</span>
        <Form endpoint="/api/airman/cohorts" reload submit="Create cohort and code" fields={[
          { name: "name", label: "Cohort name", required: true, help: "e.g. Malmstrom Pilot · Group A" },
          { name: "code", label: "Join code", required: true, help: "4 to 12 letters, numbers or dashes, e.g. FROST-A" },
        ]} />
      </section>
      {classes.length === 0 && <p>No cohorts yet.</p>}
      {classes.map((c) => {
        const ms = members.filter((m) => m.class_id === c.id);
        const codes = invites.filter((i) => i.class_id === c.id);
        const set = c.lineups ?? [];
        const lead = c.facilitator_id ? who(c.facilitator_id) : null;
        const addable = live.filter((p) => !ms.some((m) => m.user_id === p.id));
        return (
          <section key={c.id} className="card" style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{c.name}</h2>
              <span className="help">Codes: {codes.length ? codes.map((i) => <b key={i.id} style={{ letterSpacing: ".12em", marginLeft: 6 }}>{i.code}</b>) : "none active"}</span>
            </div>
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
              <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                <span className="k">FACILITATOR</span>
                <p style={{ margin: 0 }}>{lead ? (lead.display_name ?? lead.email) : "Not assigned"}</p>
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.facilitator", class_id: c.id }} reload submit="Assign" fields={[
                  { name: "profile_id", label: "Lead facilitator", type: "select", value: c.facilitator_id ?? "", options: [["", "None"], ...leads.map((p) => [p.id, p.display_name ?? p.email] as [string, string])] },
                ]} />
              </div>
              <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                <span className="k">MATERIAL SET</span>
                <p style={{ margin: 0 }}>{set.length ? set.map((k) => `L${k} ${lineupName(k)} (${trio(k).map(code).join(" · ")})`).join("; ") : "No lineups assigned"}</p>
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.lineups", class_id: c.id }} reload submit="Set lineups" fields={[
                  { name: "lineups", label: "Lineups (e.g. 1,2,3 or 1-8 as 1,2,3,4,5,6,7,8)", value: set.join(","), help: lineupOpts.map((k) => `L${k} ${lineupName(k)}`).join(" · ") },
                ]} />
              </div>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              <span className="k">MEMBERS · {ms.length}</span>
              <table className="table"><tbody>
                {ms.map((m) => {
                  const p = who(m.user_id);
                  return <tr key={m.id}><td>{p ? (p.display_name ?? p.email) : m.user_id}<br /><span className="help">{p?.anon_id} · {p?.role}{m.seat ? ` · ${m.seat} seat` : ""}</span></td><td><ActionButton ghost endpoint="/api/airman/admin" body={{ action: "cohort.member.remove", id: m.id }} label="Remove from cohort" /></td></tr>;
                })}
              </tbody></table>
              {addable.length > 0 && (
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.member.add", class_id: c.id }} reload submit="Add to cohort" fields={[
                  { name: "profile_id", label: "Add a member", type: "select", options: addable.map((p) => [p.id, `${p.display_name ?? p.email} · ${p.role}`] as [string, string]) },
                ]} />
              )}
            </div>
          </section>
        );
      })}
    </main>
  );
}
