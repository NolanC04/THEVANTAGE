import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { SERIES, SERIES_NAME, workbookBySlug, entryId } from "@/lib/workbooks/registry";
import type { FrameworkEntry } from "@/lib/frameworks/entries";
import { Workbook, type WorkbookSaved } from "@/components/workbooks/Workbook";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const w = workbookBySlug((await params).slug);
  return w ? { title: `${w.title} · ${SERIES_NAME} No. ${w.number}`, description: `${w.promise} ${w.pitch}` } : {};
}

export default async function WorkbookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = workbookBySlug(slug);
  if (!w) notFound();
  const member = await currentMember();

  let saved: WorkbookSaved = null;
  if (member) {
    // The member's own row only.
    const rows = await store().list<FrameworkEntry>("framework_entries", { member_id: member.id, framework_id: entryId(w.slug) });
    const r = rows[0];
    if (r) {
      const d = r.data as { answers?: Record<string, string | number | boolean>; step?: number };
      saved = { answers: d.answers ?? {}, step: typeof d.step === "number" ? d.step : 0, saved_at: r.saved_at };
    }
  }
  const nextUp = SERIES.filter((s) => s.number !== w.number).slice(0, 2);

  return (
    <div className="pt-[120px] md:pt-[150px] pb-[var(--section)]">
      <section className="wrap">
        <p className="eyebrow"><Link href="/library/workbooks" className="no-underline">{SERIES_NAME} · No. {w.number}</Link></p>
        <h1 className="h2 mt-6 max-w-[16ch]">{w.promise}</h1>
        <p className="body mt-6 max-w-[38rem]">{w.pitch}</p>
        <p className="mt-8 mb-0 max-w-[40rem] title italic text-[26px] leading-[1.3]" style={{ color: "var(--color-text)" }}>{w.definition}</p>
        {w.definitionCredit && <p className="mt-3 mb-0 text-[13px]" style={{ color: "var(--color-dim)" }}>{w.definitionCredit}</p>}
        {w.worthNote && <p className="mt-6 mb-0 text-[14px] max-w-[40rem]" style={{ color: "var(--color-muted)" }}>{w.worthNote}</p>}
        <p className="mt-6 mb-0 text-[14px]" style={{ color: "var(--color-dim)" }}>{w.title} · {w.skills.join(" · ")} · seven steps, a Blueprint and a 30-day check-in · one weekend · free</p>
      </section>

      <section className="wrap mt-16 md:mt-20">
        {member ? (
          <Workbook wb={w} saved={saved} pdfHref={w.pdf ? `/api/workbooks/${w.slug}/pdf` : undefined} />
        ) : (
          <div className="rule-top pt-10 grid md:grid-cols-2 gap-12">
            <ol className="p-0 m-0 list-none">
              {w.steps.map((s, i) => (
                <li key={s.id} className="flex gap-5 py-4 border-b border-[var(--color-rule-faint)]">
                  <span className="title text-[24px]" style={{ color: "var(--color-gold)" }}>{i + 1}</span>
                  <span>
                    <span className="title text-[22px] block" style={{ color: "var(--color-text)" }}>{s.title}</span>
                    <span className="text-[13px]" style={{ color: "var(--color-dim)" }}>{s.kicker.split(" · ").slice(1).join(" · ")}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div>
              <p className="body">Free, no strings attached. Your email opens it, with no card. Work through it here and your answers save to an Almanac only you can read, or download the fillable PDF and use a pen.</p>
              <Link className="btn-gold mt-6 inline-block" href={`/begin?next=/library/workbooks/${w.slug}`}>Begin with your email</Link>
            </div>
          </div>
        )}
      </section>

      {w.author && (
        <section className="wrap mt-24" aria-labelledby="author-h">
          <div className="rule-top pt-8 max-w-[44rem]">
            <p className="eyebrow" id="author-h">Why this exists</p>
            {w.author.paragraphs.map((t, i) => <p key={i} className="body mt-5 mb-0">{t}</p>)}
            <p className="mt-6 mb-0 text-[14px]" style={{ color: "var(--color-dim)" }}>{w.author.name} · {w.author.credentials}</p>
          </div>
        </section>
      )}

      <section className="wrap mt-24">
        <div className="rule-top pt-8">
          <p className="eyebrow">Next in the series</p>
          <ul className="p-0 mt-6 list-none grid md:grid-cols-2 gap-8">
            {nextUp.map((s) => (
              <li key={s.slug}>
                <p className="eyebrow text-[11px] eyebrow-dim">No. {s.number}{s.status === "coming" ? " · Coming" : ""}</p>
                <p className="title text-[26px] mt-2 mb-0">{s.title}</p>
                <p className="body mt-2 mb-0 text-[15px]">{s.promise}</p>
              </li>
            ))}
          </ul>
          <p className="body mt-10 text-[15px]">Want help putting this to work? [NOLAN: link for 1-on-1 conversations]</p>
        </div>
      </section>
    </div>
  );
}
