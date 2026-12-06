import { currentProfile, isAdmin } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ActionButton } from "@/components/airman/Form";
import { lineupOf, needsCheckIn, missedInARow, recallDayOf, fieldSetLineups, type SessionLike } from "@/lib/airman/cycle";
import type { FieldSet } from "@/lib/airman/fieldsets";
import type { Entry } from "@/lib/airman/data";

const DAY = 86_400_000;
type Member = { class_id: string; user_id: string; role: string; seat?: string; mentor?: boolean };
type App = { id: string; name: string; email: string; unit: string | null; shift: string | null; group_pref: string | null; goal: string | null; answers: string[]; supervisor_name: string; supervisor_email: string; status: string; at: string };

/** Operating Model v1.0: applications, seats, huddle leads, and the early warning (two missed touches in a row). */
export default async function Cycle() {
  const me = (await currentProfile())!;
  const db = store();
  const [apps, classes, members, people, sessions, joins, entries, sets] = await Promise.all([
    db.list<App>("applications", undefined, { column: "at", ascending: false }),
    db.list<{ id: string; name: string | null }>("classes"),
    db.list<Member>("class_members"),
    db.list<{ id: string; anon_id: string; display_name: string | null; role: string }>("profiles"),
    db.list<SessionLike & { opened_at: string }>("class_sessions"),
    db.list<{ class_session_id: string; user_id: string }>("class_joins"),
    db.list<Entry>("module_entries"),
    db.list<FieldSet>("field_sets"),
  ]);
  const now = Date.now();
  const name = (id: string) => { const x = people.find((q) => q.id === id); return x?.display_name ?? x?.anon_id ?? id.slice(0, 6); };
  // Touches per member: recall reps (due on day 2/7/21 after sealing) and field sets (due when the cohort's next lineup opens).
  const touchesOf = (m: Member) => {
    const mine = entries.filter((e) => e.user_id === m.user_id && e.sealed_at);
    const recall = mine.map((e) => ({ due: Date.parse(e.sealed_at!) + recallDayOf(e.module_number) * DAY, done: e.reviews.some((r) => r.day === recallDayOf(e.module_number)) }));
    const joined = new Set(joins.filter((j) => j.user_id === m.user_id).map((j) => j.class_session_id));
    const classSessions = sessions.filter((s) => s.class_id === m.class_id);
    const field = fieldSetLineups(classSessions, joined).map((k) => {
      const next = classSessions.filter((s) => lineupOf(Math.min(...s.module_numbers)) > k).sort((a, b) => a.opened_at.localeCompare(b.opened_at))[0];
      return { due: next ? Date.parse(next.opened_at) : Infinity, done: sets.some((f) => f.user_id === m.user_id && f.lineup === k) };
    });
    return [...recall, ...field];
  };
  const admin = isAdmin(me);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <section className="card"><span className="k">EARLY WARNING · CORE SEATS</span>
        <p className="help" style={{ margin: 0 }}>Two missed touches in a row (recall reps, field sets). Reach out personally within 48 hours; nothing here is sent automatically.</p>
        <table className="table"><thead><tr><th>Member</th><th>Cohort</th><th>Missed in a row</th></tr></thead><tbody>
          {members.filter((m) => m.seat === "core").map((m) => ({ m, run: missedInARow(touchesOf(m), now), flag: needsCheckIn(touchesOf(m), now) })).filter((x) => x.run > 0).sort((a, b) => b.run - a.run).map(({ m, run, flag }) => (
            <tr key={`${m.class_id}-${m.user_id}`}><td>{name(m.user_id)}</td><td>{classes.find((c) => c.id === m.class_id)?.name ?? "—"}</td><td style={{ fontWeight: flag ? 700 : 400, color: flag ? "var(--color-danger, #9b2c2c)" : undefined }}>{run}{flag ? " · check in" : ""}</td></tr>
          ))}
        </tbody></table>
      </section>
      <section className="card"><span className="k">SEATS AND HUDDLE LEADS</span>
        <p className="help" style={{ margin: 0 }}>Ten core and five open seats per group. Huddle leads see huddle names only, never anyone&apos;s Almanac.</p>
        {classes.map((c) => (
          <div key={c.id} style={{ marginTop: 10 }}>
            <b>{c.name ?? "Unnamed cohort"}</b> · core {members.filter((m) => m.class_id === c.id && m.seat === "core").length}/10
            <table className="table"><thead><tr><th>Member</th><th>Seat</th><th>Huddle lead</th></tr></thead><tbody>
              {members.filter((m) => m.class_id === c.id && m.role !== "comparison").map((m) => (
                <tr key={m.user_id}><td>{name(m.user_id)}</td>
                  <td><ActionButton ghost endpoint="/api/airman/seat" body={{ class_id: c.id, user_id: m.user_id, seat: m.seat === "core" ? "open" : "core" }} label={m.seat === "core" ? "core · make open" : "open · make core"} /></td>
                  <td><ActionButton ghost endpoint="/api/airman/seat" body={{ class_id: c.id, user_id: m.user_id, mentor: !m.mentor }} label={m.mentor ? "lead · remove" : "make lead"} /></td></tr>
              ))}
            </tbody></table>
          </div>
        ))}
      </section>
      <section className="card"><span className="k">CORE-SEAT APPLICATIONS</span>
        <p className="help" style={{ margin: 0 }}>Public form at /airman/apply. Keep anyone in a direct supervisory line out of the same group. {admin ? "" : "Contact details are visible to facilitators for scheduling only."}</p>
        {apps.map((a) => (
          <details key={a.id} className="card" style={{ marginTop: 8 }}>
            <summary style={{ cursor: "pointer" }}><b>{a.name}</b> · {a.unit ?? "—"} · {a.shift ?? "—"} · group {a.group_pref ?? "either"} · <i>{a.status}</i></summary>
            <p><b>Goal:</b> {a.goal ?? "—"}</p>
            {a.answers.map((x, i) => <p key={i}><b>Q{i + 1}:</b> {x}</p>)}
            <p className="help">{a.email} · supervisor {a.supervisor_name} ({a.supervisor_email}) · consent given {new Date(a.at).toLocaleDateString()}</p>
            {a.status === "new" && <div style={{ display: "flex", gap: 8 }}><ActionButton endpoint="/api/airman/seat" body={{ application_id: a.id, status: "accepted" }} label="Accept" /><ActionButton ghost endpoint="/api/airman/seat" body={{ application_id: a.id, status: "declined" }} label="Decline" /></div>}
          </details>
        ))}
        {!apps.length && <p className="help">No applications yet.</p>}
      </section>
    </main>
  );
}
