import { store } from "@/lib/airman/store";
import type { Profile } from "@/lib/airman/auth";
import { lineupOptions } from "@/lib/airman/admin-view";
import { PASSPHRASE_ROLES } from "@/lib/airman/cohort-rules";
import { Form, ActionButton } from "@/components/airman/Form";
import { CohortCreator, LineupPicker } from "@/components/airman/AdminCohortTools";

type Cls = { id: string; name: string; created_at: string; facilitator_id?: string | null; lineups?: number[] | null };
type Invite = { id: string; code: string; role: string; class_id: string | null; active: boolean };

const nameOf = (p?: Profile | null) => (p ? p.display_name ?? p.email : "—");

/** Cohorts: passphrases, lead facilitator, material set and members. Every change is audit-logged. */
export default async function AdminCohorts() {
  const db = store();
  const [classes, members, people, invites] = await Promise.all([
    db.list<Cls>("classes", undefined, { column: "created_at", ascending: false }),
    db.list<{ id: string; class_id: string; user_id: string; role: string; seat?: string | null }>("class_members"),
    db.list<Profile>("profiles"),
    db.list<Invite>("invites", { active: true }),
  ]);
  const live = people.filter((p) => !p.removed_at);
  const who = (id: string) => live.find((p) => p.id === id) ?? people.find((p) => p.id === id);
  const leads: [string, string][] = live.filter((p) => p.role === "facilitator" || p.role === "admin").map((p) => [p.id, nameOf(p)]);
  const opts = lineupOptions();
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Cohorts</h1>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">NEW COHORT</span>
        <CohortCreator opts={opts} leads={leads} />
      </section>
      {classes.length > 1 && (
        <nav aria-label="Jump to cohort" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {classes.map((c) => <a key={c.id} href={`#c-${c.id}`} className="btn-ghost" style={{ textDecoration: "none" }}>{c.name}</a>)}
        </nav>
      )}
      {classes.length === 0 && <p>No cohorts yet.</p>}
      {classes.map((c) => {
        const ms = members.filter((m) => m.class_id === c.id);
        const codes = invites.filter((i) => i.class_id === c.id);
        const lead = c.facilitator_id ? who(c.facilitator_id) : null;
        const addable = live.filter((p) => !ms.some((m) => m.user_id === p.id));
        const others = classes.filter((x) => x.id !== c.id);
        return (
          <section key={c.id} id={`c-${c.id}`} className="card" style={{ display: "grid", gap: 16, scrollMarginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{c.name}</h2>
              <span className="help">{codes.length ? "Open to new members" : "Closed: no active passphrase"} · {ms.length} member{ms.length === 1 ? "" : "s"} · created {new Date(c.created_at).toLocaleDateString()}</span>
            </div>

            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))" }}>
              <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                <span className="k">PASSPHRASES</span>
                {codes.length === 0 && <p style={{ margin: 0 }}>None active. Nobody new can join until you add one.</p>}
                {codes.length > 0 && (
                  <table className="table"><tbody>
                    {codes.map((i) => (
                      <tr key={i.id}>
                        <td style={{ fontWeight: 600, letterSpacing: ".15em" }}>{i.code}</td>
                        <td>joins as {i.role}</td>
                        <td><ActionButton ghost endpoint="/api/airman/admin" body={{ action: "cohort.code.retire", id: i.id }} label="Retire" confirm={`Retire ${i.code}? Anyone who already joined stays in; nobody new can use it.`} /></td>
                      </tr>
                    ))}
                  </tbody></table>
                )}
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.code.add", class_id: c.id }} reload submit="Add passphrase" fields={[
                  { name: "code", label: "Passphrase", help: "Your choice, or leave blank to generate one. Valid until retired." },
                  { name: "role", label: "Joins as", type: "select", options: PASSPHRASE_ROLES.map((r) => [r, r] as [string, string]) },
                ]} />
              </div>

              <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                <span className="k">LEAD FACILITATOR</span>
                <p style={{ margin: 0 }}>{lead ? nameOf(lead) : "Not assigned"}</p>
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.facilitator", class_id: c.id }} reload submit="Assign" fields={[
                  { name: "profile_id", label: "Change to", type: "select", value: c.facilitator_id ?? "", options: [["", "None"], ...leads] },
                ]} />
                <span className="k" style={{ marginTop: 8 }}>RENAME</span>
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.rename", class_id: c.id }} reload submit="Rename" fields={[
                  { name: "name", label: "Cohort name", value: c.name, required: true },
                ]} />
              </div>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <span className="k">MATERIAL SET · MODULES THIS COHORT RUNS</span>
              <p className="help" style={{ margin: 0 }}>Facilitators can open only these lineups for this cohort. With none ticked, any lineup may be opened. You, as admin, are never held to it.</p>
              <LineupPicker classId={c.id} opts={opts} current={c.lineups ?? []} />
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <span className="k">MEMBERS · {ms.length}</span>
              {ms.length > 0 && (
                <table className="table"><tbody>
                  {ms.map((m) => {
                    const p = who(m.user_id);
                    return (
                      <tr key={m.id}>
                        <td>{nameOf(p)}<br /><span className="help">{p?.anon_id} · {p?.role}{m.seat ? ` · ${m.seat} seat` : ""}</span></td>
                        <td>{others.length > 0 && (
                          <Form endpoint="/api/airman/admin" extra={{ action: "cohort.member.move", id: m.id }} reload submit="Move" fields={[
                            { name: "to_class_id", label: "Move to", type: "select", options: others.map((x) => [x.id, x.name] as [string, string]) },
                          ]} />
                        )}</td>
                        <td><ActionButton ghost endpoint="/api/airman/admin" body={{ action: "cohort.member.remove", id: m.id }} label="Remove from cohort" /></td>
                      </tr>
                    );
                  })}
                </tbody></table>
              )}
              {addable.length > 0 && (
                <Form endpoint="/api/airman/admin" extra={{ action: "cohort.member.add", class_id: c.id }} reload submit="Add to cohort" fields={[
                  { name: "profile_id", label: "Add someone who already has an account", type: "select", options: addable.map((p) => [p.id, `${nameOf(p)} · ${p.role}`] as [string, string]) },
                ]} />
              )}
            </div>

            {codes.length > 0 && (
              <div><ActionButton ghost endpoint="/api/airman/admin" body={{ action: "cohort.close", class_id: c.id }} label="Close to new members" confirm={`Close ${c.name}? Every passphrase is retired. Members, sessions and entries stay.`} /></div>
            )}
          </section>
        );
      })}
    </main>
  );
}
