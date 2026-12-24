import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/airman/auth";
import { launchpadPages, lineupName } from "@/lib/airman/launchpad";
import { trio, code } from "@/lib/airman/program";

/** Launchpad: every lineup (set of three) and every section of its evening, one page each. */
export default async function Launchpad() {
  const p = await requireRole(["learner", "assistant", "facilitator", "admin", "comparison"]);
  if (p.role === "comparison") redirect("/airman/app");
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <span className="k">Launchpad</span>
      <h1 style={{ margin: 0, fontSize: 28 }}>Every lineup, section by section</h1>
      <p className="help" style={{ margin: 0 }}>In class, your facilitator moves the room and your phone follows on the live page. Here you can go back through any section.</p>
      <Link className="btn" href="/airman/app/live">Go to the live class</Link>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {Array.from({ length: 8 }, (_, i) => i + 1).map((k) => {
          const pages = launchpadPages(k);
          return (
            <li key={k} className="card" style={{ display: "grid", gap: 8 }}>
              <span className="k">Lineup {k}{pages[0].drafted ? " · drafted" : ""}</span>
              <strong style={{ fontSize: 18 }}>{lineupName(k)}</strong>
              <span className="help">{trio(k).map((n) => code(n)).join(" · ")}</span>
              <details>
                <summary style={{ cursor: "pointer", minHeight: 32 }}>Class materials</summary>
                <ol style={{ margin: "8px 0 0", paddingLeft: 22, display: "grid", gap: 4 }}>
                  {pages.filter(s => s.module !== 1 || s.part === "lesson").map((s) => (
                    <li key={s.i}>{s.module === 1 ? <Link href="/airman/app/m/1">Module 01 — Gratitude</Link> : <Link href={`/airman/app/launchpad/${k}/${s.i}`}>{s.t} · {s.label}</Link>}</li>
                  ))}
                </ol>
              </details>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
