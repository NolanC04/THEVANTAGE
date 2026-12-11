import Link from "next/link";
import { store } from "@/lib/airman/store";
import type { Profile } from "@/lib/airman/auth";
import { lineupOptions, setLabel } from "@/lib/airman/admin-view";
import { PASSPHRASE_ROLES } from "@/lib/airman/cohort-rules";
import { Form } from "@/components/airman/Form";
import { CohortCreator } from "@/components/airman/AdminCohortTools";

type Cls = { id: string; name: string; created_at: string; facilitator_id?: string | null; lineups?: number[] | null };

const nameOf = (p?: Profile | null) => (p ? p.display_name ?? p.email : "—");
const ROLE_ORDER = ["learner", "assistant", "comparison", "facilitator", "rater", "admin"];

/** The admin's front page: what needs a decision, every cohort at a glance, and the common assignments in one place. */
export default async function AdminDashboard() {
  const db = store();
  const [people, classes, members, invites, apps, proposals, sessions] = await Promise.all([
    db.list<Profile>("profiles"),
    db.list<Cls>("classes", undefined, { column: "created_at", ascending: false }),
    db.list<{ id: string; class_id: string; user_id: string }>("class_members"),
    db.list<{ id: string; code: string; role: string; class_id: string | null; active: boolean }>("invites", { active: true }),
    db.list<{ id: string; status: string }>("applications"),
    db.list<{ id: string }>("import_proposals", { status: "pending" }),
    db.list<{ id: string; class_id: string | null; closed_at: string | null }>("class_sessions", { closed_at: null }),
  ]);
  const live = people.filter((p) => !p.removed_at);
  const byRole = ROLE_ORDER.map((r) => [r, live.filter((p) => p.role === r).length] as const).filter(([, n]) => n > 0);
  const leads: [string, string][] = live.filter((p) => p.role === "facilitator" || p.role === "admin").map((p) => [p.id, nameOf(p)]);
  const newApps = apps.filter((a) => a.status === "new").length;
  const codesOf = (id: string) => invites.filter((i) => i.class_id === id);
  const looseCodes = invites.filter((i) => !i.class_id);
  const cohortOpts: [string, string][] = classes.map((c) => [c.id, c.name]);

  const todo: [string, string][] = [
    ...(newApps ? [[`${newApps} application${newApps === 1 ? "" : "s"} waiting for a decision`, "/airman/admin/applications"] as [string, string]] : []),
    ...(proposals.length ? [[`${proposals.length} material proposal${proposals.length === 1 ? "" : "s"} to approve`, "/airman/admin/material#proposals"] as [string, string]] : []),
    ...classes.filter((c) => !c.facilitator_id).map((c) => [`${c.name} has no lead facilitator`, `/airman/admin/cohorts#c-${c.id}`] as [string, string]),
    ...classes.filter((c) => !(c.lineups ?? []).length).map((c) => [`${c.name} has no material set`, `/airman/admin/cohorts#c-${c.id}`] as [string, string]),
    ...(looseCodes.length ? [[`${looseCodes.length} personal code${looseCodes.length === 1 ? "" : "s"} still active (retire once the person is in)`, "/airman/admin/people"] as [string, string]] : []),
  ];

  const stats: [string, string | number, string][] = [
    ["People", live.length, byRole.map(([r, n]) => `${n} ${r}`).join(" · ") || "none yet"],
    ["Cohorts", classes.length, `${classes.filter((c) => codesOf(c.id).length).length} open to new members`],
    ["Passphrases", invites.length, `${invites.length - looseCodes.length} cohort · ${looseCodes.length} personal`],
    ["Live classes", sessions.length, sessions.length ? "running now" : "none running"],
  ];

  return (
    <main className="page-wide" style={{ display: "grid", gap: 18 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Dashboard</h1>

      <section style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))" }}>
        {stats.map(([l, n, sub]) => (
          <div key={l} className="card" style={{ display: "grid", gap: 4 }}>
            <span className="k">{l.toUpperCase()}</span>
            <span style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.1 }}>{n}</span>
            <span className="help">{sub}</span>
          </div>
        ))}
      </section>

      <section className="card" style={{ display: "grid", gap: 8 }}>
        <span className="k">NEEDS YOU · {todo.length}</span>
        {todo.length === 0 ? <p style={{ margin: 0 }}>Nothing waiting.</p> : (
          <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
            {todo.map(([t, h]) => <li key={t}><Link href={h}>{t}</Link></li>)}
          </ul>
        )}
      </section>

      <section className="card" style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
          <span className="k">COHORTS · {classes.length}</span>
          <Link href="/airman/admin/cohorts">Manage cohorts →</Link>
        </div>
        {classes.length === 0 ? <p style={{ margin: 0 }}>No cohorts yet. Create one below.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table className="table"><thead><tr><th>Cohort</th><th>Lead</th><th>Material</th><th>Members</th><th>Passphrases</th></tr></thead><tbody>
              {classes.map((c) => {
                const codes = codesOf(c.id);
                return (
                  <tr key={c.id}>
                    <td><Link href={`/airman/admin/cohorts#c-${c.id}`}><b>{c.name}</b></Link></td>
                    <td>{c.facilitator_id ? nameOf(people.find((p) => p.id === c.facilitator_id)) : <span className="help">Not assigned</span>}</td>
                    <td>{setLabel(c.lineups)}</td>
                    <td>{members.filter((m) => m.class_id === c.id).length}</td>
                    <td>{codes.length ? codes.map((i) => <span key={i.id} style={{ display: "inline-block", marginRight: 8, fontWeight: 600, letterSpacing: ".12em" }}>{i.code}{i.role !== "learner" ? <span className="help" style={{ letterSpacing: 0, fontWeight: 400 }}> ({i.role})</span> : null}</span>) : <span className="help">Closed</span>}</td>
                  </tr>
                );
              })}
            </tbody></table>
          </div>
        )}
      </section>

      <section style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", alignItems: "start" }}>
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <span className="k">PUT SOMEONE IN A COHORT</span>
          {classes.length && live.length ? (
            <Form endpoint="/api/airman/admin" extra={{ action: "cohort.member.add" }} reload submit="Assign" fields={[
              { name: "profile_id", label: "Person", type: "select", options: live.map((p) => [p.id, `${nameOf(p)} · ${p.role}`] as [string, string]) },
              { name: "class_id", label: "Cohort", type: "select", options: cohortOpts },
            ]} />
          ) : <p style={{ margin: 0 }}>Needs at least one cohort and one person with an account.</p>}
          <p className="help" style={{ margin: 0 }}>For someone without an account yet, give them a passphrase instead.</p>
        </div>
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <span className="k">ISSUE A PASSPHRASE</span>
          {classes.length ? (
            <Form endpoint="/api/airman/admin" extra={{ action: "cohort.code.add" }} reload submit="Issue" fields={[
              { name: "class_id", label: "Cohort", type: "select", options: cohortOpts },
              { name: "code", label: "Passphrase", help: "Your choice, or blank to generate one. Valid until you retire it." },
              { name: "role", label: "Joins as", type: "select", options: PASSPHRASE_ROLES.map((r) => [r, r] as [string, string]) },
            ]} />
          ) : <p style={{ margin: 0 }}>Create a cohort first.</p>}
        </div>
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <span className="k">ASSIGN A LEAD FACILITATOR</span>
          {classes.length && leads.length ? (
            <Form endpoint="/api/airman/admin" extra={{ action: "cohort.facilitator" }} reload submit="Assign" fields={[
              { name: "class_id", label: "Cohort", type: "select", options: cohortOpts },
              { name: "profile_id", label: "Facilitator", type: "select", options: leads },
            ]} />
          ) : <p style={{ margin: 0 }}>Needs a cohort and someone with the facilitator role (set roles on <Link href="/airman/admin/people">People</Link>).</p>}
        </div>
      </section>

      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">NEW COHORT</span>
        <CohortCreator opts={lineupOptions()} leads={leads} />
      </section>

      <section style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
        {([
          ["/airman/admin/people", "People", "Add or cut personnel, change roles, personal codes."],
          ["/airman/admin/material", "Material", "Modules M01–M24, proposals to approve, Closing Laws, GENE validation."],
          ["/airman/admin/submissions", "Submissions", "Shared entries and completion counts. Private Almanacs stay private."],
          ["/airman/admin/views", "View as", "Open the learner, facilitator or rater screens."],
        ] as const).map(([h, l, d]) => (
          <Link key={h} href={h} className="card" style={{ textDecoration: "none", color: "inherit", display: "grid", gap: 4 }}>
            <span className="k">{l.toUpperCase()}</span>
            <span>{d}</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
