import { currentProfile } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { cohortsOf } from "@/lib/airman/cohorts";
import { huddles } from "@/lib/airman/cycle";

/** Midpoint huddle (about week 3 of each cycle): five Airmen, led by a mentor where one is set. Names only; no Almanac access. */
export default async function Huddle() {
  const p = (await currentProfile())!;
  const db = store();
  const cohorts = await cohortsOf(p.id);
  const people = await db.list<{ id: string; anon_id: string; display_name: string | null }>("profiles");
  const name = (id: string) => { const x = people.find((q) => q.id === id); return x?.display_name ?? x?.anon_id ?? "Member"; };
  const blocks = await Promise.all(cohorts.map(async (c) => {
    const members = (await db.list<{ user_id: string; role: string; mentor?: boolean }>("class_members", { class_id: c.id })).filter((m) => m.role !== "comparison").map((m) => ({ id: m.user_id, mentor: Boolean(m.mentor) }));
    const groups = huddles(members);
    return { c, group: groups.find((g) => g.some((m) => m.id === p.id)) ?? null };
  }));
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <p className="k">MIDPOINT HUDDLE</p>
      <h1 style={{ fontSize: 22, margin: 0 }}>Forty-five minutes, five people, about three weeks after each lineup.</h1>
      <p style={{ margin: 0 }}>Bring your field set in progress: what you&apos;ve tried, what&apos;s stuck. The huddle meets in person or on Discord voice; the time is set in your cohort&apos;s channel.</p>
      {blocks.map(({ c, group }) => (
        <div key={c.id} className="card">
          <span className="k">{(c.name ?? "Your cohort").toUpperCase()}</span>
          {group ? (
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
              {group.map((m) => <li key={m.id}>{name(m.id)}{m.mentor ? " · huddle lead" : ""}{m.id === p.id ? " (you)" : ""}</li>)}
            </ul>
          ) : <p className="help">You&apos;re not in a huddle for this cohort yet.</p>}
        </div>
      ))}
      {!blocks.length && <p className="help">Join a cohort to see your huddle.</p>}
    </main>
  );
}
