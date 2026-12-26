import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { programBySlug, moduleOf } from "@/lib/content";
import { currentMember } from "@/lib/auth";
import { moduleGate } from "@/lib/access";
import { accessFor } from "@/lib/entitlements";
import { guideFor } from "@/lib/module-guide";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

/** The module's field work as a printable sheet. Written on paper; nothing is collected. */
export default async function Worksheet({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  const program = await programBySlug(slug);
  const number = Number(n);
  if (!program || !Number.isInteger(number)) notFound();
  const mod = await moduleOf(program.id, number);
  const work = guideFor(slug, number)?.fieldWork;
  if (!mod || !work) notFound();
  const member = await currentMember();
  if (!member) redirect(`/begin?next=${encodeURIComponent(`/programs/${slug}/${number}/worksheet`)}`);
  if (!moduleGate(member, program, mod, await accessFor(member, program)).open) redirect(`/programs/${slug}/${number}`);

  return (
    <article className="wrap max-w-[760px] pt-[110px] md:pt-16 pb-[var(--section)] worksheet">
      <p className="eyebrow">Module {number} · {mod.title}</p>
      <h1 className="h2-sm mt-4">{work.title}</h1>
      <p className="body mt-5">{work.standard.charAt(0).toUpperCase() + work.standard.slice(1)}</p>
      <div className="flex flex-wrap gap-6 items-center mt-6 no-print">
        <PrintButton label="Print the worksheet" />
        <Link href={`/programs/${slug}/${number}`}>Back to the module</Link>
      </div>
      <ol className="sheet-prompts">
        {work.prompts.map((p) => (
          <li key={p.q}>
            <p className="m-0">{p.q}</p>
            {p.note && <p className="note">{p.note}</p>}
            <div className="write" aria-hidden />
          </li>
        ))}
      </ol>
    </article>
  );
}
