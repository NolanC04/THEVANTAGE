import Link from "next/link";
import { serviceLabel } from "@/lib/service";
import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import type { ImportDraft, Program, Module } from "@/lib/types";
import { ProgramPublish } from "@/components/ProgramPublish";
import { PostButton } from "@/components/PostButton";
import { ActionForm } from "@/components/ActionForm";
import type { Cohort } from "@/lib/types";
import type { StudioloPackage } from "@/lib/studiolo-package";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const m = await currentMember();
  if (!m) redirect("/begin?next=/admin");
  if (!isAdmin(m)) return <section className="wrap pt-14 md:pt-20 pb-24"><p className="body">This page is for the author of record only.</p></section>;
  const db = store();
  const [drafts, apps, inquiries, programs, modules, cohorts] = await Promise.all([
    db.list<ImportDraft>("import_drafts", undefined, { column: "received_at", ascending: false }),
    db.list<{ id: string; full_name: string; email: string; where_now: string; service?: string | null; intends_to_build: string; created_at: string }>("cohort_applications", undefined, { column: "created_at", ascending: false }),
    db.list<{ id: string; name: string; organization: string; work_email: string; created_at: string }>("org_inquiries", undefined, { column: "created_at", ascending: false }),
    db.list<Program>("programs", undefined, { column: "word", ascending: true }),
    db.list<Module>("modules"),
    db.list<Cohort>("cohorts", undefined, { column: "starts_on", ascending: true }),
  ]);
  const byProgram = (word: string) => drafts.filter((d) => (d.payload as StudioloPackage).piece.program?.toUpperCase() === word);
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <p className="eyebrow">Admin · <Link href="/admin/forge">FORGE: develop the material →</Link> · <Link href="/admin/insights">Insights: who&apos;s here and what moved →</Link> · <Link href="/airman/admin">Military and veterans console →</Link></p>
      <h1 className="h2 mt-6">Programs</h1>
      <div className="mt-6"><PostButton endpoint="/api/admin/programs" body={{ action: "preorder_open_all" }} label="Open every ready narrative journey for preorder" variant="line" /></div>
      <p className="body mt-4">Each narrative journey publishes on its own. Its modules appear as you publish their lesson drafts below; an unpublished module never shows publicly.</p>
      <ul className="mt-10 p-0 list-none">
        {programs.map((pr) => {
          const tracks = modules.filter((mo) => mo.program_id === pr.id);
          const live = tracks.filter((mo) => mo.status === "published").length;
          const pending = byProgram(pr.word).filter((d) => d.status === "draft").length;
          return (
            <li key={pr.id} className="rule-top py-6 grid gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <p className="title text-[26px] m-0">{pr.word} <span className="text-[14px]" style={{ color: "var(--color-dim)" }}>{pr.family ?? "Flagship"}</span></p>
                <span className="text-[13px]" style={{ color: pr.status === "published" ? "var(--color-gold)" : "var(--color-dim)" }}>
                  Narrative journey {pr.status}{pr.preorder_open ? " · open for preorder" : ""} · {live}/{tracks.length} modules live · {pending} lesson draft{pending === 1 ? "" : "s"} waiting
                </span>
              </div>
              {pr.slug !== "aapex" && <ProgramPublish slug={pr.slug} published={pr.status === "published"} preorder={Boolean(pr.preorder_open)} priceId={pr.preorder_price_id ?? null} />}
            </li>
          );
        })}
      </ul>
      <h2 className="h2 mt-24">Studiolo drafts</h2>
      <p className="body mt-4">Releases from Studiolo land here. Nothing is public until you publish it as author of record.</p>
      <ul className="mt-10 p-0 list-none">
        {drafts.length === 0 && <li className="body rule-top pt-6">No drafts.</li>}
        {drafts.map((d) => {
          const p = d.payload as StudioloPackage;
          return (
            <li key={d.id} className="rule-top py-5 flex flex-wrap justify-between gap-4">
              <Link href={`/admin/${d.id}`} className="title text-[22px]">{p.piece.title}</Link>
              <span className="text-[13px]" style={{ color: d.status === "draft" ? "var(--color-gold)" : "var(--color-dim)" }}>
                {p.format} · v{d.version} · {d.status} · {new Date(d.received_at).toLocaleString()}
              </span>
            </li>
          );
        })}
      </ul>
      <h2 className="h2-sm mt-24">Civilian cohort dates</h2>
      <p className="body mt-4">Each date shows on the public cohort calendar on the home and cohort pages. Military and veteran cohorts are free and run from the <Link href="/airman/admin">military console</Link>.</p>
      <ul className="mt-8 p-0 list-none text-[15px]">
        {cohorts.length === 0 && <li className="body rule-top pt-6">No civilian dates yet. The calendar says &ldquo;announced soon&rdquo; until you add one.</li>}
        {cohorts.map((c) => (
          <li key={c.id} className="rule-top py-4 flex flex-wrap justify-between items-center gap-4">
            <span>{c.name} · starts {c.starts_on ?? "—"}{c.info_session_on ? ` · info session ${c.info_session_on}` : ""} · {c.seats} seats · {c.open ? "open" : "closed"}</span>
            <PostButton endpoint="/api/admin/cohorts" body={{ action: "delete", id: c.id }} label="Remove" variant="line" />
          </li>
        ))}
      </ul>
      <div className="mt-8 max-w-[760px]">
        <ActionForm endpoint="/api/admin/cohorts" columns={2} submit="Add cohort date" success="Added. Reload to see it on the calendar." fields={[
          { name: "name", label: "Cohort name (e.g. Summer cohort)" },
          { name: "starts_on", label: "Start date (YYYY-MM-DD)" },
          { name: "info_session_on", label: "Info session date (optional, YYYY-MM-DD)", required: false },
          { name: "seats", label: "Seats", required: false },
          { name: "open", label: "Open for applications", type: "select", options: ["Yes", "No"] },
        ]} />
      </div>
      <h2 className="h2-sm mt-24">Cohort applications</h2>
      <p className="body mt-3"><Link href="/admin/cohorts">Release modules and graduate cohorts →</Link></p>
      <ul className="mt-8 p-0 list-none text-[15px]">
        {apps.length === 0 && <li className="body rule-top pt-6">None yet.</li>}
        {apps.map((a) => (
          <li key={a.id} className="rule-top py-5">
            <p className="m-0">{a.full_name} · <a href={`mailto:${a.email}`}>{a.email}</a> · <span style={{ color: "var(--color-dim)" }}>{a.service ? `${serviceLabel(a.service)} · ` : ""}{a.where_now}</span></p>
            <p className="body m-0 mt-2 text-[15px]">{a.intends_to_build}</p>
          </li>
        ))}
      </ul>
      <h2 className="h2-sm mt-24">Licensing inquiries</h2>
      <ul className="mt-8 p-0 list-none text-[15px]">
        {inquiries.length === 0 && <li className="body rule-top pt-6">None yet.</li>}
        {inquiries.map((q) => (
          <li key={q.id} className="rule-top py-4">{q.organization} · {q.name} · <a href={`mailto:${q.work_email}`}>{q.work_email}</a></li>
        ))}
      </ul>
    </section>
  );
}
