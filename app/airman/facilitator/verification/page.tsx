import { store } from "@/lib/airman/store";
import { currentProfile, isAdmin } from "@/lib/airman/auth";
import { settings } from "@/lib/airman/data";
import { Form } from "@/components/airman/Form";
import { SUPERVISOR_ITEMS, SUPERVISOR_SCALE_STATUS, SUPERVISOR_WAVES, WINDOW_DAYS, supervisorMeans, waveSchedule } from "@/lib/airman/verification";

export const dynamic = "force-dynamic";

type Prereg = { version: number; body: string; sha256: string; locked_at: string };
type App = { id: string; name: string; status: string };
type Link = { application_id: string; wave: string; used_at: string | null };

/** Verification Engine: preregistration, wave schedule, comparison intake, supervisor rating links. */
export default async function Verification() {
  const p = await currentProfile();
  const db = store();
  const [preregs, apps, links, ratings, comparison, cfg] = await Promise.all([
    db.list<Prereg>("preregistrations", undefined, { column: "version", ascending: false }),
    db.list<App>("applications", { status: "accepted" }),
    db.list<Link>("supervisor_links"),
    db.list<{ wave: string; responses: number[] }>("supervisor_ratings"),
    db.count("profiles", { role: "comparison" }),
    settings(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const latest = preregs[0];
  const means = supervisorMeans(ratings, SUPERVISOR_ITEMS.length, cfg.report_threshold);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Verification</h1>
      <p className="help" style={{ margin: 0 }}>Lock the plan before the baseline, measure on schedule, keep a comparison group, and hear from supervisors. Pilot data stays in the airman tables and never enters civilian reports.</p>

      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">1 · PREREGISTRATION</span>
        {latest ? (
          <>
            <p style={{ margin: 0 }}>Version {latest.version} locked {new Date(latest.locked_at).toLocaleDateString()} · SHA-256 <code>{latest.sha256.slice(0, 16)}…</code>{latest.locked_at.slice(0, 10) > (waveSchedule().find((w) => w.wave === "T0")?.opens ?? "") ? <b> · locked after the baseline opened; report this</b> : null}</p>
            <details><summary>Read the locked plan</summary><pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{latest.body}</pre></details>
          </>
        ) : (
          <p className="gap" style={{ margin: 0 }}>[NOLAN: lock the analysis plan before {waveSchedule().find((w) => w.wave === "T0")?.opens}. Nothing is locked yet.]</p>
        )}
        {isAdmin(p) ? (
          <Form endpoint="/api/airman/verification" reload submit={latest ? "Lock a new version" : "Lock version 1"} extra={{ action: "lock_prereg" }} fields={[
            { name: "body", label: "Hypotheses, primary measures (SWLS, GSE, BRS), waves, comparison group, analysis (group means, difference-in-differences, Cohen's d), exclusions and stopping rules", type: "textarea", rows: 10, required: true },
            { name: "confirm", label: "I understand a locked version can't be edited, only followed by a newer version.", type: "checkbox", required: true },
          ]} />
        ) : <p className="help" style={{ margin: 0 }}>Only Nolan (admin) locks the plan.</p>}
      </section>

      <section className="card">
        <span className="k">2 · WAVE SCHEDULE</span>
        <p className="help">From the 2027 cohort dates. Each window stays open {WINDOW_DAYS} days by default ([NOLAN: confirm]); the follow-up runs 60–90 days after Lineup 8.</p>
        <table className="table"><thead><tr><th>Wave</th><th>Who</th><th>Opens</th><th>Closes</th><th>Now</th></tr></thead><tbody>
          {waveSchedule().map((w) => (
            <tr key={w.wave}><td>{w.wave} · {w.label}</td><td>{w.who}</td><td>{w.opens}</td><td>{w.closes}</td><td>{today < w.opens ? "upcoming" : today > w.closes ? "closed" : <b>open</b>}</td></tr>
          ))}
        </tbody></table>
      </section>

      <section className="card" style={{ display: "grid", gap: 6 }}>
        <span className="k">3 · COMPARISON GROUP</span>
        <p style={{ margin: 0 }}>{comparison} of 15–20 comparison participants enrolled.</p>
        <p className="help" style={{ margin: 0 }}>Enrol them with a comparison passphrase from Admin → People. They sign the agreement, answer the same check-ins on the same waves, and never see curriculum.</p>
      </section>

      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">4 · SUPERVISOR RATINGS</span>
        {!SUPERVISOR_ITEMS.length && <p className="gap" style={{ margin: 0 }}>[NOLAN: approve the supervisor rating items (Supervisor Observation Report) and {SUPERVISOR_SCALE_STATUS.replace(/^\[NOLAN: |\]$/g, "")}. Links can be made now; they open when the items are in.]</p>}
        <table className="table"><thead><tr><th>Applicant</th>{SUPERVISOR_WAVES.map(([w, l]) => <th key={w} title={l}>{w}</th>)}</tr></thead><tbody>
          {apps.map((a) => (
            <tr key={a.id}><td>{a.name}</td>{SUPERVISOR_WAVES.map(([w]) => {
              const l = links.find((x) => x.application_id === a.id && x.wave === w);
              return <td key={w}>{l ? (l.used_at ? "rated" : "sent") : "—"}</td>;
            })}</tr>
          ))}
          {!apps.length && <tr><td colSpan={5} className="help">No accepted core-seat applicants yet.</td></tr>}
        </tbody></table>
        {apps.length > 0 && (
          <Form endpoint="/api/airman/verification" submit="Make link" extra={{ action: "make_link" }} fields={[
            { name: "application_id", label: "Applicant", type: "select", required: true, options: [["", "Choose"], ...apps.map((a) => [a.id, a.name] as [string, string])] },
            { name: "wave", label: "Wave", type: "select", required: true, options: [["", "Choose"], ...SUPERVISOR_WAVES.map(([w, l]) => [w, `${w} · ${l}`] as [string, string])] },
          ]} />
        )}
        <table className="table"><thead><tr><th>Wave</th><th>n</th><th>Item means</th></tr></thead><tbody>
          {means.map((m) => <tr key={m.wave}><td>{m.wave} · {m.label}</td><td>{m.n}</td><td>{m.means ? m.means.join(" · ") : m.n ? `hidden below ${cfg.report_threshold} responses` : "—"}</td></tr>)}
        </tbody></table>
      </section>
    </main>
  );
}
