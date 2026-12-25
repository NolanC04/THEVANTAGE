import Link from "next/link";
import { currentProfile } from "@/lib/airman/auth";
import { modules, entriesOf, openSessions, settings } from "@/lib/airman/data";
import { store } from "@/lib/airman/store";
import { PHASES, code, sessionOf, gap } from "@/lib/airman/program";
import { Painting } from "@/components/airman/Painting";
import type { Join } from "@/lib/airman/access";
import { cohortsOf } from "@/lib/airman/cohorts";
import { DailyRep } from "./DailyRep";
import { Reviews } from "./Reviews";
import { WEEK0_ITEMS, week0Done, repsRecorded, lineupOf, type Week0 } from "@/lib/airman/cycle";
import { openFieldSets, type FieldSet } from "@/lib/airman/fieldsets";
import { AGREEMENT_VERSION } from "@/lib/airman/agreement";

export default async function Modules({ searchParams }: { searchParams: Promise<{ phase?: string }> }) {
  const p = (await currentProfile())!;
  const sp = await searchParams;
  const phase = PHASES.find((x) => x.key === sp.phase) ?? PHASES[0];
  const [mods, entries, sessions, joins, s, rep] = await Promise.all([
    modules(), entriesOf(p.id), openSessions(), store().list<Join>("class_joins", { user_id: p.id }), settings(),
    store().get<{ id: string }>("daily_reps", { user_id: p.id, day: new Date().toISOString().slice(0, 10) }),
  ]);
  if (p.role === "comparison")
    return (
      <main className="page">
        <h1 style={{ fontSize: 22 }}>Check-ins</h1>
        <p>You&apos;re in the comparison group. Your part is the four short check-ins.</p>
        <Link className="btn" href="/airman/app/checkins">Open check-ins</Link>
      </main>
    );
  const myCohorts = await cohortsOf(p.id);
  const db = store();
  const [intake, feedbackRows, seats, agreed, t0, openSets, mySets, repCount] = await Promise.all([
    db.get("intake", { user_id: p.id }),
    db.list<{ module_number: number }>("feedback", { user_id: p.id }),
    db.list<{ seat?: string; mentor?: boolean }>("class_members", { user_id: p.id }),
    db.get("agreements", { user_id: p.id, version: AGREEMENT_VERSION }),
    db.get("checkins", { user_id: p.id, wave: "T0" }),
    openFieldSets(p),
    db.list<FieldSet>("field_sets", { user_id: p.id }),
    db.count("daily_reps", { user_id: p.id }),
  ]);
  const core = seats.some((x) => x.seat === "core");
  const w0: Week0 = { signedIn: true, cohort: myCohorts.length > 0, agreement: Boolean(agreed), t0: Boolean(t0) };
  const dueSets = openSets.filter((k) => !mySets.some((f) => f.lineup === k && !f.standby));
  const lineupNames = Object.fromEntries(mods.filter((m) => m.number <= 8).map((m) => [m.number, m.content.lineup?.name ?? null]));
  const reps = repsRecorded(entries.reduce((a, e) => a + e.reviews.length, 0), repCount);
  const joined = new Set(joins.map((j) => j.class_session_id));
  // An open class for one of my cohorts that I haven't joined yet: one tap to join.
  const cohortClass = sessions.find((x) => x.class_id && !joined.has(x.id) && myCohorts.some((c) => c.id === x.class_id));
  const tonight = new Set(sessions.filter((x) => joined.has(x.id)).flatMap((x) => x.module_numbers));
  const staff = p.role !== "learner";
  const sealed = new Set(entries.filter((e) => e.sealed_at).map((e) => e.module_number));
  const resume = [...tonight].sort((a, b) => a - b).find((n) => !sealed.has(n));
  const resumeEntry = entries.find((e) => e.module_number === resume);
  // Every finished module asks for its after-check once: the same five statements as the baseline.
  const answered = new Set(feedbackRows.map((f) => f.module_number));
  const feedbackDue = entries.filter((e) => (e.check_answers || e.sealed_at) && !answered.has(e.module_number)).map((e) => e.module_number).sort((a, b) => a - b);
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <h1 style={{ fontSize: 22, margin: "8px 0 0" }}>Your modules</h1>
      {myCohorts.length > 0 && (
        <p className="help" style={{ margin: 0 }}>Your cohort: <b>{myCohorts.map((c) => c.name ?? "Unnamed").join(" · ")}</b></p>
      )}
      {cohortClass && (
        <Link href={`/airman/app/join?code=${cohortClass.code}`} className="card" style={{ textDecoration: "none", color: "var(--color-ink)", borderColor: "var(--color-primary)" }}>
          <span className="k">YOUR COHORT&apos;S CLASS IS OPEN</span>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Join {cohortClass.module_numbers.map(code).join(" · ")}</div>
        </Link>
      )}
      {resume ? (
        <Link href={`/airman/app/m/${resume}`} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", textDecoration: "none", color: "var(--color-ink)", minHeight: 64 }}>
          <span style={{ display: "grid", gap: 4 }}>
            <span className="k">TONIGHT · SESSION P{sessionOf(resume)}</span>
            <span style={{ fontWeight: 600 }}>{resumeEntry?.bridge_at ? "Continue" : "Start"} {code(resume)} · slide {resumeEntry?.bridge_at ? 9 : 1}</span>
          </span>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </Link>
      ) : (
        <Link href="/airman/app/join" className="card" style={{ textDecoration: "none", color: "var(--color-ink)" }}>
          <span className="k">IN CLASS?</span>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Join with the class code</div>
        </Link>
      )}
      {!intake && (
        <Link href="/airman/app/start" className="card" style={{ textDecoration: "none", color: "var(--color-ink)", borderColor: "var(--color-primary)" }}>
          <span className="k">START HERE · YOUR BASELINE</span>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Five minutes on where you stand before Module 01</div>
        </Link>
      )}
      {feedbackDue.map((n) => (
        <Link key={`fb-${n}`} href={`/airman/app/m/${n}#feedback`} className="card" style={{ textDecoration: "none", color: "var(--color-ink)" }}>
          <span className="k">AFTER {code(n)} · TWO MINUTES</span>
          <div style={{ fontWeight: 600, marginTop: 4 }}>How did {code(n)} land? Same five statements as your baseline.</div>
        </Link>
      ))}
      {core && !week0Done(w0) && (
        <div className="card" style={{ borderColor: "var(--color-primary)" }}>
          <span className="k">BEFORE LINEUP 1 · WEEK 0</span>
          <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
            {WEEK0_ITEMS.map(([k, label]) => <li key={k} style={{ textDecoration: w0[k] ? "line-through" : undefined, color: w0[k] ? "var(--color-muted)" : undefined }}>{label}</li>)}
          </ul>
          <p className="help" style={{ margin: "8px 0 0" }}>Arrive at Lineup 1 with these done, so the first hour goes to the work. <Link href="/airman/app/checkins">Agreement and check-in</Link></p>
        </div>
      )}
      {dueSets.map((k) => (
        <Link key={k} href={`/airman/app/field-set?l=${k}`} className="card" style={{ textDecoration: "none", color: "var(--color-ink)", borderColor: "var(--color-primary)" }}>
          <span className="k">FIELD SET · LINEUP {k}{lineupNames[lineupOf(k)] ? ` · ${String(lineupNames[lineupOf(k)]).toUpperCase()}` : ""}</span>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Due at the start of your next lineup</div>
        </Link>
      ))}
      {s.daily_reps_between_sessions && <DailyRep prompt={mods.find((m) => m.number === resume)?.content.daily_rep ?? null} done={Boolean(rep)} />}
      <Reviews entries={entries.filter((e) => e.sealed_at).map((e) => ({ n: e.module_number, sealed_at: e.sealed_at!, reviews: e.reviews.map((r) => r.day) }))} />
      <div className="seg" role="tablist" aria-label="Phase">
        {PHASES.map((ph) => (
          <Link key={ph.key} role="tab" aria-selected={ph.key === phase.key} href={`/airman/app?phase=${ph.key}`}>Phase {ph.n}</Link>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {mods.filter((m) => m.phase === phase.key).map((m) => {
          const open = staff || tonight.has(m.number) || (sealed.has(m.number) && s.modules_readable_after_completion);
          const state = sealed.has(m.number) ? "SEALED" : tonight.has(m.number) ? "TONIGHT" : open ? "OPEN" : "LOCKED";
          const inner = (
            <>
              {open && m.image_url && <Painting src={m.image_url} variant="tile" />}
              <span style={{ position: "relative", display: "flex", justifyContent: "space-between", padding: 12 }}>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>{code(m.number)}</span>
                <span className="pill" style={open ? { background: "rgba(247,242,232,.9)", color: "var(--color-primary)" } : undefined}>{state}</span>
              </span>
              <span className="serif" style={{ position: "relative", padding: 12, fontSize: 17, lineHeight: 1.2 }}>{m.content.title ?? gap("title")}</span>
            </>
          );
          return open ? (
            <Link key={m.id} href={`/airman/app/m/${m.number}`} className="tile tile-free">{inner}<span className="free-ribbon">FREE</span></Link>
          ) : (
            <div key={m.id} className="tile tile-locked tile-free" aria-disabled="true">{inner}<span className="free-ribbon">FREE</span></div>
          );
        })}
      </div>
      <p className="help" style={{ margin: 0 }}>Reps recorded: <b>{reps}</b> · <Link href="/airman/app/huddle">Your huddle</Link> · <Link href="/airman/app/manual">Field Manual</Link></p>
      <p className="help">Your facilitator opens modules for your class. Everything you write goes into your Almanac, which you can export or delete from the Almanac tab.</p>
    </main>
  );
}
