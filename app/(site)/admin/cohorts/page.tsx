import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { store } from "@/lib/store";
import type { Cohort } from "@/lib/types";
import { AdminNav } from "@/components/AdminNav";
import { ActionForm } from "@/components/ActionForm";
import { PostButton } from "@/components/PostButton";
import { serviceLabel } from "@/lib/service";

export const metadata: Metadata = { title: "Cohorts and schedule", robots: { index: false } };
export const dynamic = "force-dynamic";

type Session = { id: string; cohort_id: string; on_date: string; title: string; modules: number[]; covered: boolean };
type App = { id: string; full_name: string; email: string; where_now: string; service?: string | null; intends_to_build: string };

export default async function Cohorts() {
  await requireAdmin("/admin/cohorts");
  const db = store();
  const [cohorts, sessions, apps] = await Promise.all([
    db.list<Cohort>("cohorts", undefined, { column: "starts_on" }),
    db.list<Session>("cohort_sessions", undefined, { column: "on_date" }),
    db.list<App>("cohort_applications", undefined, { column: "created_at", ascending: false }),
  ]);
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <AdminNav />
      <h1 className="h2">Launchpad Cohorts</h1>
      <p className="body mt-4">Civilian cohorts. Military cohorts, rooms and live class run from the military console.</p>
      {cohorts.length === 0 && <p className="body mt-8">No cohorts yet. Add one below.</p>}
      {cohorts.map((c) => {
        const mine = sessions.filter((s) => s.cohort_id === c.id);
        const planned = new Set(mine.flatMap((s) => s.modules));
        const covered = new Set(mine.filter((s) => s.covered).flatMap((s) => s.modules));
        return (
          <article key={c.id} className="rule-top mt-10 pt-8">
            <h2 className="title text-[28px] m-0">{c.name}</h2>
            <p className="body mt-2 text-[15px]">Starts {c.starts_on ?? "—"} · {c.seats} seats · {c.open ? "open" : "closed"}</p>
            <h3 className="eyebrow mt-6">Material coverage · {covered.size} of 24 covered, {planned.size} scheduled</h3>
            <ol className="list-none p-0 mt-3 grid gap-1" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))", maxWidth: 420 }}>
              {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => (
                <li key={n} className="mono text-center text-[12px] py-2" style={{ border: "1px solid #001F11", background: covered.has(n) ? "#001F11" : planned.has(n) ? "#C8A97E" : "transparent", color: covered.has(n) ? "#F2EEE3" : "#001F11" }}>{n}</li>
              ))}
            </ol>
            <h3 className="eyebrow mt-8">Schedule</h3>
            <ul className="list-none p-0 mt-3">
              {mine.length === 0 && <li className="body">No sessions scheduled.</li>}
              {mine.map((s) => (
                <li key={s.id} className="rule-top py-3 flex flex-wrap items-center justify-between gap-3">
                  <span>{s.on_date} · {s.title} · {s.modules.length ? `modules ${s.modules.join(", ")}` : "no modules"}{s.covered ? " · covered" : ""}</span>
                  <span className="flex gap-3">
                    <PostButton endpoint="/api/admin/schedule" body={{ action: "covered", id: s.id, covered: !s.covered }} label={s.covered ? "Undo covered" : "Mark covered"} variant="line" />
                    <PostButton endpoint="/api/admin/schedule" body={{ action: "delete", id: s.id }} label="Remove" variant="line" />
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 max-w-[760px]">
              <ActionForm endpoint="/api/admin/schedule" columns={2} extra={{ cohort_id: c.id }} submit="Add session" success="Added. Reload to see it." fields={[
                { name: "on_date", label: "Date (YYYY-MM-DD)" },
                { name: "title", label: "Session title" },
                { name: "modules", label: "Modules covered (e.g. 1, 2, 3)", required: false },
              ]} />
            </div>
            <div className="mt-6"><PostButton endpoint="/api/admin/cohorts" body={{ action: "delete", id: c.id }} label="Remove this cohort" variant="line" /></div>
          </article>
        );
      })}
      <h2 className="h2-sm mt-20">Add a cohort</h2>
      <div className="mt-8 max-w-[760px]">
        <ActionForm endpoint="/api/admin/cohorts" columns={2} submit="Add cohort" success="Added. Reload to see it." fields={[
          { name: "name", label: "Cohort name (e.g. Summer cohort)" },
          { name: "starts_on", label: "Start date (YYYY-MM-DD)" },
          { name: "info_session_on", label: "Info session date (optional, YYYY-MM-DD)", required: false },
          { name: "seats", label: "Seats (up to 30)", required: false },
          { name: "open", label: "Open for applications", type: "select", options: ["Yes", "No"] },
        ]} />
      </div>
      <h2 className="h2-sm mt-20">Applications</h2>
      <ul className="mt-8 p-0 list-none text-[15px]">
        {apps.length === 0 && <li className="body">None yet.</li>}
        {apps.map((a) => (
          <li key={a.id} className="rule-top py-5">
            <p className="m-0">{a.full_name} · <a href={`mailto:${a.email}`}>{a.email}</a> · {a.service ? `${serviceLabel(a.service)} · ` : ""}{a.where_now}</p>
            <p className="body m-0 mt-2 text-[15px]">{a.intends_to_build}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
