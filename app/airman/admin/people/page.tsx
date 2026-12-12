import { store } from "@/lib/airman/store";
import { env } from "@/lib/airman/env";
import type { Profile } from "@/lib/airman/auth";
import { Form, ActionButton } from "@/components/airman/Form";

const ROLES = ["learner", "assistant", "comparison", "facilitator", "rater", "admin"] as const;

/** Add and cut personnel, change roles. Admin only; every change is audit-logged. */
export default async function AdminPeople() {
  const db = store();
  const [people, members, classes, invites] = await Promise.all([
    db.list<Profile>("profiles", undefined, { column: "created_at" }),
    db.list<{ id: string; class_id: string; user_id: string }>("class_members"),
    db.list<{ id: string; name: string }>("classes"),
    db.list<{ id: string; code: string; role: string; class_id: string | null; active: boolean; used?: boolean; created_at?: string }>("invites"),
  ]);
  const cohortsOf = (id: string) => [...new Set(members.filter((m) => m.user_id === id).map((m) => classes.find((c) => c.id === m.class_id)?.name ?? "—"))];
  const active = people.filter((p) => !p.removed_at);
  const removed = people.filter((p) => p.removed_at);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>People</h1>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">ADD PERSONNEL</span>
        <p className="help" style={{ margin: 0 }}>Makes a code that sets a role. Everyone who signs up with it gets that role (and that cohort, if you pick one) until you retire it, so retire personal codes once the person is in.</p>
        <Form endpoint="/api/airman/admin" extra={{ action: "person.invite" }} reload submit="Create code" fields={[
          { name: "role", label: "Role", type: "select", options: ROLES.filter((r) => r !== "admin").map((r) => [r, r] as [string, string]) },
          { name: "class_id", label: "Cohort (optional)", type: "select", options: [["", "None"], ...classes.map((c) => [c.id, c.name] as [string, string])] },
          { name: "unit", label: "Unit (optional)" },
          { name: "flight", label: "Flight (optional)" },
        ]} />
      </section>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">ACTIVE · {active.length}</span>
        <table className="table"><thead><tr><th>Person</th><th>Role</th><th>Cohorts</th><th>Change role</th><th></th></tr></thead><tbody>
          {active.map((p) => {
            const me = p.email === env.adminEmail;
            return (
              <tr key={p.id}>
                <td><b>{p.display_name ?? p.email}</b><br /><span className="help">{p.anon_id}{p.display_name ? ` · ${p.email}` : ""}</span></td>
                <td>{p.role}</td>
                <td>{cohortsOf(p.id).join(", ") || "—"}</td>
                <td style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{me ? <span className="help">your account · locked</span> : ROLES.filter((r) => r !== p.role).map((r) => <ActionButton key={r} ghost endpoint="/api/airman/roles" body={{ id: p.id, role: r }} label={r} />)}</td>
                <td>{!me && <ActionButton ghost endpoint="/api/airman/admin" body={{ action: "person.remove", id: p.id }} label="Remove" confirm={`Remove ${p.display_name ?? p.email}? They lose access and leave every cohort. Their own entries stay theirs.`} />}</td>
              </tr>
            );
          })}
        </tbody></table>
      </section>
      {removed.length > 0 && (
        <section className="card" style={{ display: "grid", gap: 10 }}>
          <span className="k">REMOVED · {removed.length}</span>
          <table className="table"><tbody>
            {removed.map((p) => <tr key={p.id}><td>{p.display_name ?? p.email}<br /><span className="help">{p.anon_id} · removed {new Date(p.removed_at!).toLocaleDateString()}</span></td><td><ActionButton ghost endpoint="/api/airman/admin" body={{ action: "person.restore", id: p.id }} label="Restore access" /></td></tr>)}
          </tbody></table>
        </section>
      )}
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">CODES</span>
        <table className="table"><thead><tr><th>Code</th><th>Role</th><th>Cohort</th><th></th></tr></thead><tbody>
          {invites.filter((i) => i.active).map((i) => <tr key={i.id}><td style={{ fontWeight: 600, letterSpacing: ".15em" }}>{i.code}</td><td>{i.role}</td><td>{classes.find((c) => c.id === i.class_id)?.name ?? "—"}</td><td><ActionButton ghost endpoint="/api/airman/invites" body={{ id: i.id, active: false }} label="Retire" /></td></tr>)}
        </tbody></table>
      </section>
    </main>
  );
}
