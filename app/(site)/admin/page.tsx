import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import type { ImportDraft, Program, Module } from "@/lib/types";
import { ProgramPublish } from "@/components/ProgramPublish";
import { PriceField, FoundingSwitch } from "@/components/PriceField";
import { priceBook } from "@/lib/price-book";
import { PRICE_FIELDS, programPrice } from "@/lib/prices";
import { AdminNav } from "@/components/AdminNav";
import type { StudioloPackage } from "@/lib/studiolo-package";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const m = await currentMember();
  if (!m) redirect("/begin?next=/admin");
  if (!isAdmin(m)) return <section className="wrap pt-14 md:pt-20 pb-24"><p className="body">This page is for the author of record only.</p></section>;
  const db = store();
  const [drafts, inquiries, programs, modules] = await Promise.all([
    db.list<ImportDraft>("import_drafts", undefined, { column: "received_at", ascending: false }),
    db.list<{ id: string; name: string; organization: string; work_email: string; created_at: string }>("org_inquiries", undefined, { column: "created_at", ascending: false }),
    db.list<Program>("programs", undefined, { column: "word", ascending: true }),
    db.list<Module>("modules"),
  ]);
  const { book, ready } = await priceBook();
  const saved = ready ? await db.list<{ key: string }>("site_prices") : [];
  const isSaved = (key: string) => saved.some((r) => r.key === key);
  const byProgram = (word: string) => drafts.filter((d) => (d.payload as StudioloPackage).piece.program?.toUpperCase() === word);
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <AdminNav />
      <h1 className="h2 mt-6">Prices</h1>
      <p className="body mt-4">Each amount is what the site shows and what checkout charges. Change a number and save it. A program&apos;s own price is set on its row below.</p>
      {!ready && <p role="alert" className="error mt-4">Saving isn&apos;t switched on yet: the price table hasn&apos;t been created. The amounts below are in force.</p>}
      <div className="mt-8 grid gap-5">
        {PRICE_FIELDS.map((f) => <PriceField key={f.key} priceKey={f.key} label={f.label} value={book[f.key]} saved={isSaved(f.key)} />)}
        <FoundingSwitch open={book.founding_open === 1} />
      </div>
      <h2 className="h2 mt-24">Programs</h2>
      <p className="body mt-4">Each narrative journey publishes on its own. Its modules appear as you publish their lesson drafts below; an unpublished module never shows publicly.</p>
      <ul className="mt-10 p-0 list-none">
        {programs.map((pr) => {
          const tracks = modules.filter((mo) => mo.program_id === pr.id);
          const live = tracks.filter((mo) => mo.status === "published").length;
          const pending = byProgram(pr.word).filter((d) => d.status === "draft").length;
          return (
            <li key={pr.id} className="rule-top py-6 grid gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <p className="title text-[26px] m-0"><Link href={`/programs/${pr.slug}`}>{pr.word}</Link> <span className="text-[14px]" style={{ color: "var(--color-dim)" }}>{pr.family ?? "Flagship"}</span></p>
                <span className="text-[13px]" style={{ color: pr.status === "published" ? "var(--color-gold)" : "var(--color-dim)" }}>
                  Narrative journey {pr.status} · {live}/{tracks.length} modules live · {pending} lesson draft{pending === 1 ? "" : "s"} waiting
                </span>
              </div>
              <p className="m-0 flex flex-wrap gap-x-4 gap-y-2 text-[14px]">
                {[...tracks].sort((a, b) => a.number - b.number).map((mo) => <Link key={mo.id} href={`/programs/${pr.slug}/${mo.number}`}>{String(mo.number).padStart(2, "0")} {mo.title}</Link>)}
              </p>
              {pr.slug !== "aapex" && pr.status !== "published" && <PriceField priceKey={`program:${pr.slug}`} label={`${pr.word} preorder price`} value={programPrice(book, pr.slug, tracks.length)} saved={isSaved(`program:${pr.slug}`)} />}
              {pr.slug !== "aapex" && <ProgramPublish slug={pr.slug} published={pr.status === "published"} />}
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
      <h2 className="h2-sm mt-24">Licensing preorders</h2>
      <ul className="mt-8 p-0 list-none text-[15px]">
        {inquiries.length === 0 && <li className="body rule-top pt-6">None yet.</li>}
        {inquiries.map((q) => (
          <li key={q.id} className="rule-top py-4">{q.organization} · {q.name} · <a href={`mailto:${q.work_email}`}>{q.work_email}</a></li>
        ))}
      </ul>
    </section>
  );
}
