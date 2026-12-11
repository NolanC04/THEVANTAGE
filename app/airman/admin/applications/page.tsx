import { store } from "@/lib/airman/store";
import { serviceLabel } from "@/lib/service";
import { Form } from "@/components/airman/Form";

type App = { id: string; name: string; email: string; unit: string | null; shift: string | null; group_pref: string | null; goal: string | null; answers: string[]; supervisor_name: string | null; supervisor_email: string | null; status: string; at: string; service?: string | null };

/** Applications with service status. Accept into a cohort (makes the code to send) or decline. */
export default async function AdminApplications() {
  const db = store();
  const [apps, classes] = await Promise.all([
    db.list<App>("applications", undefined, { column: "at", ascending: false }),
    db.list<{ id: string; name: string }>("classes"),
  ]);
  // Before the migration runs, service status rides at the front of the goal as "[Active duty] …".
  const service = (a: App) => (a.service ? serviceLabel(a.service) : /^\[([^\]]+)\]/.exec(a.goal ?? "")?.[1] ?? "—");
  const counts = ["Active duty", "Guard / Reserve", "Civilian"].map((l) => [l, apps.filter((a) => service(a) === l).length] as const);
  const groups: [string, App[]][] = [["New", apps.filter((a) => a.status === "new")], ["Accepted", apps.filter((a) => a.status === "accepted")], ["Declined", apps.filter((a) => a.status === "declined")]];
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Applications</h1>
      <p className="help" style={{ margin: 0 }}>{apps.length} total · {counts.map(([l, n]) => `${l} ${n}`).join(" · ")}. Keep anyone in a direct supervisory line out of the same group.</p>
      {groups.map(([label, list]) => (
        <section key={label} className="card" style={{ display: "grid", gap: 8 }}>
          <span className="k">{label.toUpperCase()} · {list.length}</span>
          {list.length === 0 && <p style={{ margin: 0 }}>None.</p>}
          {list.map((a) => (
            <details key={a.id} className="card">
              <summary style={{ cursor: "pointer" }}><b>{a.name}</b> · {service(a)} · {a.unit ?? "—"} · {a.shift ?? "—"} · group {a.group_pref ?? "either"}</summary>
              <p><b>Goal:</b> {(a.goal ?? "—").replace(/^\[[^\]]+\]\s*/, "")}</p>
              {(a.answers ?? []).map((x, i) => <p key={i}><b>Q{i + 1}:</b> {x}</p>)}
              <p className="help">{a.email} · supervisor {a.supervisor_name ?? "—"} ({a.supervisor_email ?? "—"}) · applied {new Date(a.at).toLocaleDateString()}</p>
              {a.status === "new" && (
                <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
                  <Form endpoint="/api/airman/admin" extra={{ action: "application.decide", id: a.id, status: "accepted" }} reload submit="Accept" fields={[
                    { name: "class_id", label: "Place in cohort", type: "select", options: [["", "Decide later"], ...classes.map((c) => [c.id, c.name] as [string, string])], help: "Picking a cohort makes the join code to send them." },
                  ]} />
                  <Form endpoint="/api/airman/admin" extra={{ action: "application.decide", id: a.id, status: "declined" }} reload submit="Decline" fields={[]} />
                </div>
              )}
            </details>
          ))}
        </section>
      ))}
    </main>
  );
}
