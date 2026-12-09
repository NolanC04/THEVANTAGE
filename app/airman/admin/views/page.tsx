import Link from "next/link";

const VIEWS: [string, string, string][] = [
  ["/airman/app", "Learner", "The member's app: Today, Launchpad, Live class, Almanac. You see your own entries, as any member would."],
  ["/airman/facilitator", "Facilitator", "Run of show, live class console, people, cycle (seats, applications), outcomes, field manual."],
  ["/airman/rate", "Blind rater", "The rater desk for GENE validation: reads with no names and no GENE grade shown."],
  ["/airman/admin", "Admin", "This console."],
];

/** View as another position. Your account keeps admin rights; the View menu in the header switches back. */
export default function AdminViews() {
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 24, margin: 0 }}>View as</h1>
      <p className="help" style={{ margin: 0 }}>Each view opens that position&apos;s screens as they are. Your role stays admin; the View menu in the header brings you back.</p>
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {VIEWS.map(([h, l, d]) => (
          <Link key={h} href={h} className="card" style={{ textDecoration: "none", color: "inherit", display: "grid", gap: 6 }}>
            <span className="k">{l.toUpperCase()}</span>
            <span>{d}</span>
            <span style={{ fontWeight: 600 }}>Open {l} view →</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
