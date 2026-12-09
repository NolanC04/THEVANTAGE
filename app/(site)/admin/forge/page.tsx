import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { allPrograms, tracklist } from "@/lib/content";
import { ForgeDesk } from "@/components/forge/ForgeDesk";

export const metadata = { title: "FORGE", robots: { index: false } };
export const dynamic = "force-dynamic";

/** FORGE for The Vantage's narrative journeys. Civilian evidence only; output joins the draft queue. */
export default async function ForgeVantage() {
  const m = await currentMember();
  if (!m) redirect("/begin?next=/admin/forge");
  if (!isAdmin(m)) return <section className="wrap pt-14 md:pt-20 pb-24"><p className="body">This page is for the author of record only.</p></section>;
  const programs = await allPrograms();
  const shelves = await Promise.all(programs.map(async (p) => ({ p, mods: await tracklist(p.id, true) })));
  const targets = shelves.flatMap(({ p, mods }) => mods.map((x) => ({ value: `${p.slug}#${x.number}`, label: `${String(x.number).padStart(2, "0")} · ${x.title}`, group: p.word })));
  const drafts = await store().list<{ id: string; package_id: string; status: string; received_at: string; payload: { piece: { title: string; program: string; module_number: number }; forge?: { operation: string; summary: string } } }>("import_drafts", undefined, { column: "received_at", ascending: false });
  const runs = drafts.filter((d) => d.package_id.startsWith("forge-")).slice(0, 12);
  return (
    <div className="pt-[120px]">
      <section className="wrap pb-10">
        <p className="eyebrow"><Link href="/admin" className="no-underline">Admin</Link> · FORGE</p>
        <h1 className="h2 mt-5">Develop the material from what members tell you.</h1>
        <p className="body mt-5 max-w-[46rem]">FORGE reads a module with its evidence (after-check feedback in group numbers, how many finished it), your direction and any new information you paste in, then writes a revision. It lands in your draft queue beside the Studiolo lessons and publishes only when you approve it as author of record.</p>
      </section>
      <section className="sheet" style={{ ["--fb-on" as string]: "var(--color-paper)", ["--fb-inset" as string]: "var(--color-paper-2)" }}>
        <div className="wrap py-14 grid gap-14">
          <div><p className="sheet-label mb-6">Sheet F · Run FORGE</p><ForgeDesk endpoint="/api/admin/forge" targets={targets} targetKey="program-module" queueHref="/admin" queueLabel="Open the draft queue" /></div>
          <div>
            <p className="sheet-label">Recent FORGE drafts</p>
            {runs.length === 0 ? <p className="mt-4 mb-0">None yet.</p> : (
              <ul className="mt-4 p-0 list-none sheet-rule">
                {runs.map((d) => (
                  <li key={d.id} className="sheet-rule-faint py-3">
                    <Link href={`/admin/${d.id}`}>{d.payload.piece.program} {String(d.payload.piece.module_number).padStart(2, "0")} · {d.payload.piece.title}</Link>
                    <span className="block text-[14px]" style={{ color: "var(--color-ink-muted)" }}>{d.payload.forge?.operation} · {d.payload.forge?.summary} · {d.status} · {new Date(d.received_at).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
