import { store } from "@/lib/airman/store";
import { modules } from "@/lib/airman/data";
import { code, phaseOf } from "@/lib/airman/program";
import { SHIFT_ITEMS, MIN_GROUP, impactByModule, audience, type Intake, type FeedbackRow } from "@/lib/feedback";

const f = (x: number | null | undefined, signed = false) => (x == null ? "—" : `${signed && x > 0 ? "+" : ""}${x.toFixed(1)}`);

/**
 * Progress and impact, in group numbers only: who the learners are (aggregate), how far each module has got,
 * how worth it each one was, and the average shift on the five statements from each person's own baseline.
 * A module shows nothing but its count until MIN_GROUP people have answered.
 */
export default async function Impact() {
  const db = store();
  const [intakes, fb, entries, mods] = await Promise.all([
    db.list<Intake & { user_id: string }>("intake"),
    db.list<FeedbackRow & { user_id: string }>("feedback"),
    db.list<{ module_number: number; bridge_at: string | null; check_answers: unknown; sealed_at: string | null }>("module_entries"),
    modules(),
  ]);
  const a = audience(intakes);
  const base = new Map(intakes.map((i) => [i.user_id, i.ratings]));
  const impact = impactByModule(base, fb.map((r) => ({ ...r, who: r.user_id })));
  const titleOf = (n: number) => mods.find((m) => m.number === n)?.content.title ?? "[NOLAN: title]";
  const progress = Array.from({ length: 24 }, (_, i) => i + 1).map((n) => {
    const es = entries.filter((e) => e.module_number === n);
    return { n, started: es.length, bridged: es.filter((e) => e.bridge_at).length, finished: es.filter((e) => e.check_answers || e.sealed_at).length, fb: fb.filter((r) => r.module_number === n).length };
  }).filter((r) => r.started > 0);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>Impact</h1>
      <p className="help" style={{ margin: 0 }}>
        The program&apos;s feedback loop: a baseline at onboarding, the same five statements after every module. Group numbers only. A module shows its numbers once {MIN_GROUP} people have answered; text appears unattributed and shuffled. The research measures are on Outcomes.
      </p>

      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">WHO&apos;S HERE · {a.n} BASELINE{a.n === 1 ? "" : "S"}</span>
        {a.n === 0 ? <p style={{ margin: 0 }}>No baselines yet. Learners see “Start here” on their home screen until they save one.</p> : (
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px,100%),1fr))" }}>
            <div><b>Ages</b><ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{a.ages.map(([k, n]) => <li key={k}>{k}: {n}</li>)}</ul></div>
            <div><b>Home states</b><ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{a.states.map(([k, n]) => <li key={k}>{k}: {n}</li>)}</ul></div>
            <div><b>Shared</b><ul style={{ margin: "6px 0 0", paddingLeft: 18 }}><li>Strengths or personality results: {a.personalityShared}</li><li>Supervisor contact: {a.supervisorGiven}</li></ul></div>
            <div><b>Baseline means (1–7)</b>{a.baseline ? <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{SHIFT_ITEMS.map((it, k) => <li key={it.id}>{it.text} {f(a.baseline![k])}</li>)}</ul> : <p className="help" style={{ margin: "6px 0 0" }}>Shown at {MIN_GROUP}+ baselines.</p>}</div>
          </div>
        )}
      </section>

      <section className="card"><span className="k">PROGRESS BY MODULE</span>
        {progress.length === 0 ? <p>No module work yet.</p> : (
          <table className="table"><thead><tr><th>Module</th><th>Started</th><th>Bridge in</th><th>Finished</th><th>After-checks</th></tr></thead><tbody>
            {progress.map((r) => <tr key={r.n}><td>{code(r.n)} · {titleOf(r.n)} <span className="help">({phaseOf(r.n).name})</span></td><td>{r.started}</td><td>{r.bridged}</td><td>{r.finished}</td><td>{r.fb}</td></tr>)}
          </tbody></table>
        )}
      </section>

      <section className="card"><span className="k">SHIFT FROM BASELINE · MEAN CHANGE ON 1–7</span>
        {impact.length === 0 ? <p>No after-checks yet.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table className="table"><thead><tr><th>Module</th><th>n</th><th>Worth it</th>{SHIFT_ITEMS.map((it) => <th key={it.id} title={it.text}>{it.id}</th>)}</tr></thead><tbody>
              {impact.map((m) => (
                <tr key={m.module_number}><td>{code(m.module_number)} · {titleOf(m.module_number)}</td><td>{m.n}</td>
                  {m.n < MIN_GROUP ? <td colSpan={SHIFT_ITEMS.length + 1} className="help">Shown at {MIN_GROUP}+ responses</td> : <><td>{f(m.worth)}</td>{SHIFT_ITEMS.map((_, i) => <td key={i}>{m.shift ? f(m.shift[i], true) : "—"}</td>)}</>}
                </tr>
              ))}
            </tbody></table>
          </div>
        )}
        <p className="help" style={{ margin: "8px 0 0" }}>{SHIFT_ITEMS.map((it) => `${it.id}: “${it.text}”`).join(" · ")}</p>
      </section>

      {impact.some((m) => m.fixes.length) && (
        <section className="card" style={{ display: "grid", gap: 10 }}><span className="k">WHAT LEARNERS WOULD CHANGE</span>
          {impact.filter((m) => m.fixes.length).map((m) => (
            <div key={m.module_number}><b>{code(m.module_number)} · {titleOf(m.module_number)}</b><ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{m.fixes.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          ))}
        </section>
      )}
    </main>
  );
}
