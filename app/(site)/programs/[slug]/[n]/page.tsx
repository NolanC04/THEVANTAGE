import { LessonPager } from "@/components/LessonPager";
import { lessonPages } from "@/lib/lesson-pages";
import { Gap } from "@/components/Gap";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { programBySlug, moduleOf } from "@/lib/content";
import { currentMember } from "@/lib/auth";
import { moduleGate } from "@/lib/access";
import { accessFor } from "@/lib/entitlements";
import { applyGuide, guideFor } from "@/lib/module-guide";
import { BuyAapex } from "@/components/BuyAapex";
import { PrintButton } from "@/components/PrintButton";
import { phaseFor } from "@/lib/seed";
import { renderLesson } from "@/lib/lesson";
import { store } from "@/lib/store";
import type { Intake } from "@/lib/feedback";
import { surveyFor } from "@/lib/module-survey";
import { ShiftForm } from "@/components/feedback/ShiftForm";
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
  const gate = moduleGate(member, program, mod, await accessFor(member, program));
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
            <p className="body mt-8">{slug === "aapex" ? "Module 1 is free. Buy AAPEX to open the other modules." : "This module is part of The Vantage Library."}</p>
            <div className="flex flex-wrap gap-6 mt-8 items-center">
              {slug === "aapex" && <BuyAapex />}
              <Link className={slug === "aapex" ? "btn-line" : "btn-gold"} href="/launchpad">Join a Launchpad Cohort</Link>
              {program.military_free && <Link href="/military">Serving or a veteran? It&apos;s free.</Link>}
            </div>
          </>
        )}
      </section>
    );
  }

  const [intake, sentFeedback] = await Promise.all([
    store().get<Intake>("intake", { member_id: member.id }),
    store().get("feedback", { member_id: member.id, program_slug: slug, module_number: number }),
  ]);
  const survey = surveyFor(slug, number, intake);

  const guide = guideFor(slug, number);
  const html = mod.body_md ? applyGuide(renderLesson(mod.body_md, `${slug}/${number}`, mod.title), guide) : null;
  const artwork = [...new Set([...(html ?? "").matchAll(/<img src="(\/images\/paintings\/[^"]+)" alt="([^"]*)"/g)].map((m) => `${m[1]}|${m[2]}`))].map((x) => x.split("|"));

  const surveySheet = (
          <div id="feedback" className="sheet mt-16 p-6 md:p-10 border border-[var(--color-ink)]" style={{ ["--fb-on" as string]: "var(--color-paper)", ["--fb-inset" as string]: "var(--color-paper-2)" }}>
            <p className="sheet-label">After this module · Two minutes</p>
            <h2 className="title text-[30px] mt-3 mb-0">How did it land?</h2>
            {sentFeedback ? (
              <p className="mt-4 mb-0">Sent. Thank you; it shapes the next version of this module.</p>
            ) : (
              <>
                <p className="mt-3 mb-6 text-[15px]" style={{ color: "var(--color-ink-muted)" }}>
                  The same five statements as your baseline, so the shift shows. Then a few optional questions about your growth, read only in groups of five or more, never with your name.{" "}
                  {!intake && <>You haven&apos;t set a baseline yet: <Link href={`/onboarding?next=/programs/${slug}/${number}`}>start here</Link> first, or answer now and set it after.</>}
                </p>
                <ShiftForm endpoint="/api/feedback" mode="after" questions={survey.questions} extra={{ program: slug, module: number }} done="Sent. Thank you; it shapes the next version of this module." />
              </>
            )}
            {survey.faqs.length > 0 && (
              <div className="mt-10">
                <h3 className="title text-[24px] m-0">Common questions</h3>
                {survey.faqs.map((f) => (
                  <details key={f.q} className="answer"><summary>{f.q}</summary><p>{f.a}</p></details>
                ))}
              </div>
            )}
          </div>
  );

  return (
    <>
      <section className="on-image relative min-h-[70svh] md:min-h-[560px] flex items-end overflow-hidden" style={{ background: "#0d0b08" }}>
        {mod.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mod.cover_url} alt={mod.cover_alt ?? ""} className="hero-img absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 30%" }} />
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(13,11,8,.55) 0%, rgba(13,11,8,0) 35%, rgba(13,11,8,.95) 100%)" }} />
        <div className="wrap relative pb-14 pt-24">
          {ph && <p className="eyebrow">{ph.label}</p>}
          <h1 className="h2 mt-5 uppercase text-center" style={{ fontSize: "clamp(34px,6vw,80px)" }}>Module {number} {mod.title}</h1>
          {mod.minutes && <p className="mt-6 text-[15px]" style={{ color: "var(--color-muted)" }}>Lesson · {mod.minutes} min</p>}
        </div>
      </section>
      <section className="wrap max-w-[920px] pt-16" aria-label="Teaching video">
        <ModuleVideo video={mod.video} poster={mod.cover_url} code={`Module ${String(number).padStart(2, "0")}`} eyebrowClass="eyebrow" />
      </section>
      <article className="wrap max-w-[920px] py-20 prose-v lesson">
        {html ? (
          <LessonPager pages={lessonPages(html)} after={surveySheet} />
        ) : (
          <p><Gap fallback="This lesson arrives in an upcoming release.">[NOLAN: Module {number} lesson arrives as an approved Studiolo release]</Gap></p>
        )}
      </article>
      {guide?.review && (
        <section className="wrap max-w-[920px] pb-16 prose-v lesson" aria-labelledby="review">
          <h3 id="review">Review</h3>
          <p className="slide-tag">Slide {guide.review.slide}</p>
          <p>Answer out loud or on paper before you move on.</p>
          <ol>{guide.review.questions.map((q) => <li key={q}>{q}</li>)}</ol>
        </section>
      )}
      {html && (
        <section className="wrap max-w-[920px] pb-16 lesson-resources" aria-labelledby="resources">
          <div className="rule-top pt-10">
            <h2 id="resources" className="title text-[30px] m-0">Take it with you</h2>
            <ul className="resource-list">
              <li>
                <span>This reading, on paper or as a PDF</span>
                <PrintButton label="Print the reading" />
              </li>
              {guide?.fieldWork && (
                <li>
                  <span>Worksheet: {guide.fieldWork.title} · Slides {guide.fieldWork.slides}</span>
                  <Link className="btn-line" href={`/programs/${slug}/${number}/worksheet`}>Open the worksheet</Link>
                </li>
              )}
              {artwork.map(([src, alt]) => (
                <li key={src}>
                  <span>{alt.replace("Oil painting: ", "Painting: ")}</span>
                  <a className="btn-line" href={src} download>Download</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="wrap max-w-[920px] pb-[var(--section)] no-print">
        <div className="rule-top mt-20 pt-8 flex justify-between text-[15px]">
          {number > 1 ? <Link href={`/programs/${slug}/${number - 1}`}>← Module {number - 1}</Link> : <span />}
          <Link href={`/programs/${slug}`}>All modules</Link>
          <Link href={`/programs/${slug}/${number + 1}`}>Module {number + 1} →</Link>
        </div>
      </section>
    </>
  );
}
