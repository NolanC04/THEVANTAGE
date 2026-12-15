import { Gap } from "@/components/Gap";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { programBySlug, moduleOf } from "@/lib/content";
import { currentMember, isAdmin } from "@/lib/auth";
import { moduleGate } from "@/lib/access";
import { phaseFor } from "@/lib/seed";
import { renderMarkdown } from "@/lib/markdown";
import { store } from "@/lib/store";
import type { AlmanacEntry } from "@/lib/types";
import { GeneAsks } from "@/components/GeneAsks";
import { FrameworkShelf } from "@/components/frameworks/FrameworkCard";
import { frameworksForModule } from "@/lib/frameworks/registry";
import { memberSaved } from "@/lib/frameworks/entries";
import { ShiftForm } from "@/components/feedback/ShiftForm";
import { AlmanacQuestions } from "@/components/almanac/AlmanacQuestions";
import { itemsForModule, instrumentFor } from "@/lib/almanac/instruments";
import { answersFor, cohortGate, enrollment } from "@/lib/almanac/service";
import { ModuleVideo } from "@/components/ModuleVideo";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  const program = await programBySlug(slug);
  const number = Number(n);
  if (!program || !Number.isInteger(number)) notFound();
  const mod = await moduleOf(program.id, number);
  if (!mod) notFound();
  const member = await currentMember();
  // Programs sit behind sign-in; modules inside them don't ask again.
  if (!member) redirect(`/begin?next=${encodeURIComponent(`/programs/${slug}/${number}`)}`);
  const gate = moduleGate(member, program, mod);
  if (!gate.open && gate.reason === "draft") notFound();
  const ph = program.slug === "aapex" ? phaseFor(number) : null;
  const eyebrow = `${ph ? `${ph.label} · ` : ""}Module ${String(number).padStart(2, "0")}`;

  if (!gate.open) {
    return (
      <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h2 mt-6">{mod.title}</h1>
        {gate.reason === "sign_in" ? (
          <>
            <p className="body mt-8">Sign in with your email to open this module. No card.</p>
            <Link className="btn-gold mt-8" href={`/begin?next=/programs/${slug}/${number}`}>Begin with your email</Link>
          </>
        ) : (
          <>
            <p className="body mt-8">This module is part of The Vantage Library.</p>
            <div className="flex flex-wrap gap-6 mt-8 items-center">
              <Link className="btn-gold" href="/join">Join the library, $29 a month</Link>
              {program.military_free && <Link href="/military">Serving or a veteran? It&apos;s free.</Link>}
            </div>
          </>
        )}
      </section>
    );
  }

  const admin = isAdmin(member);
  // Signed in from here on: the gate above is open only for members.
  const cg = member ? await cohortGate(member, program, number, admin) : { open: true as const };
  if (!cg.open) {
    return (
      <section className="wrap pt-[150px] pb-[var(--section)] max-w-[760px]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h2 mt-6">{mod.title}</h1>
        <p className="body mt-8">You are walking {program.word} with {cg.cohort.name}. This module opens when the cohort reaches it.</p>
        <Link className="btn-line mt-8" href="/account">Back to your library</Link>
      </section>
    );
  }
  const questions = member ? itemsForModule(slug, number, admin) : [];
  const answered = member && questions.length ? await answersFor(member, slug) : {};
  const walk = member && questions.length ? await enrollment(member, program) : null;
  const practice = slug === "aapex" ? frameworksForModule(number, admin) : [];
  const savedFw = member && practice.length ? await memberSaved(member.id) : {};
  const sealed = await store().get<AlmanacEntry>("almanac_entries", { member_id: member.id, program_slug: slug, module_number: number });
  const [intake, sentFeedback] = sealed
    ? await Promise.all([store().get("intake", { member_id: member.id }), store().get("feedback", { member_id: member.id, program_slug: slug, module_number: number })])
    : [null, null];

  return (
    <>
      <section className="on-image relative min-h-[70svh] md:min-h-[560px] flex items-end overflow-hidden" style={{ background: "#0d0b08" }}>
        {mod.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mod.cover_url} alt={mod.cover_alt ?? ""} className="hero-img absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 30%" }} />
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(13,11,8,.55) 0%, rgba(13,11,8,0) 35%, rgba(13,11,8,.95) 100%)" }} />
        <div className="wrap relative pb-14 pt-24">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="h2 mt-5 max-w-[16ch]" style={{ fontSize: "clamp(40px,5vw,72px)" }}>{mod.title}</h1>
          {mod.minutes && <p className="mt-6 text-[15px]" style={{ color: "var(--color-muted)" }}>Lesson · {mod.minutes} min</p>}
        </div>
      </section>
      <section className="wrap max-w-[920px] pt-16" aria-label="Teaching video">
        <ModuleVideo video={mod.video} poster={mod.cover_url} code={`Module ${String(number).padStart(2, "0")}`} eyebrowClass="eyebrow" />
      </section>
      <article className="wrap max-w-[920px] py-20 prose-v">
        {mod.body_md ? (
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(mod.body_md) }} />
        ) : (
          <p><Gap fallback="This lesson arrives in an upcoming release.">[NOLAN: Module {number} lesson arrives as an approved Studiolo release]</Gap></p>
        )}
      </article>
      {practice.length > 0 && (
        <section className="wrap max-w-[920px] pb-20" aria-label="Practice">
          <FrameworkShelf frameworks={practice} admin={admin} eyebrowClass="eyebrow" saved={savedFw} save={member ? { endpoint: "/api/frameworks/save", moduleNumber: number } : undefined} />
        </section>
      )}
      {questions.length > 0 && (
        <section className="wrap max-w-[920px] pb-20" aria-label="For your Almanac">
          <AlmanacQuestions
            items={questions}
            answered={answered}
            draft={instrumentFor(slug)?.status !== "approved"}
            opensWhen={walk?.mode === "cohort" ? "Your Almanac opens when your cohort graduates." : `Your Almanac opens when you finish ${program.word}.`}
          />
        </section>
      )}
      <section className="wrap max-w-[920px] pb-[var(--section)]">
        <GeneAsks
          programSlug={slug}
          moduleNumber={number}
          question={mod.gene_question}
          sealed={sealed ? { answer: sealed.answer, reply: sealed.gene_reply } : null}
        />
        {sealed && (
          <div id="feedback" className="sheet mt-16 p-6 md:p-10 border border-[var(--color-ink)]" style={{ ["--fb-on" as string]: "var(--color-paper)", ["--fb-inset" as string]: "var(--color-paper-2)" }}>
            <p className="sheet-label">After this module · Two minutes</p>
            <h2 className="title text-[30px] mt-3 mb-0">How did it land?</h2>
            {sentFeedback ? (
              <p className="mt-4 mb-0">Sent. Thank you; it shapes the next version of this module.</p>
            ) : (
              <>
                <p className="mt-3 mb-6 text-[15px]" style={{ color: "var(--color-ink-muted)" }}>
                  The same five statements as your baseline, so the shift shows.{" "}
                  {!intake && <>You haven&apos;t set a baseline yet: <Link href={`/onboarding?next=/programs/${slug}/${number}`}>start here</Link> first, or answer now and set it after.</>}
                </p>
                <ShiftForm endpoint="/api/feedback" mode="after" extra={{ program: slug, module: number }} done="Sent. Thank you; it shapes the next version of this module." />
              </>
            )}
          </div>
        )}
        <div className="rule-top mt-20 pt-8 flex justify-between text-[15px]">
          {number > 1 ? <Link href={`/programs/${slug}/${number - 1}`}>← Module {number - 1}</Link> : <span />}
          <Link href={`/programs/${slug}`}>All modules</Link>
          <Link href={`/programs/${slug}/${number + 1}`}>Module {number + 1} →</Link>
        </div>
      </section>
    </>
  );
}
