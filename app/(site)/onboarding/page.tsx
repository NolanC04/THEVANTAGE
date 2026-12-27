import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { IntakeSteps } from "@/components/feedback/IntakeSteps";
import type { Intake } from "@/lib/feedback";

export const metadata: Metadata = { title: "Start here" };
export const dynamic = "force-dynamic";

/** Onboarding: the profile and the baseline every later after-check is measured against. */
export default async function Onboarding({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const member = await currentMember();
  if (!member) redirect(`/begin?next=${encodeURIComponent(`/onboarding?next=${safeNext}`)}`);
  const prev = await store().get<Intake>("intake", { member_id: member.id });
  const init = prev ? { age: prev.age, city: prev.city, state: prev.state, supervisor_name: prev.supervisor_name, supervisor_email: prev.supervisor_email, motivations: prev.motivations, goals: prev.goals, skills: prev.skills, passions: prev.passions, experiences: prev.experiences, personality: prev.personality } : undefined;
  return (
    <div className="pt-14 md:pt-20">
      <section className="sheet" aria-labelledby="ob-h" style={{ ["--fb-on" as string]: "var(--color-paper)", ["--fb-inset" as string]: "var(--color-paper-2)" }}>
        <div className="wrap max-w-[860px] py-16 md:py-20">
          <p className="sheet-label">Start here · Your baseline</p>
          <h1 id="ob-h" className="h2 mt-5">Where you stand before you begin.</h1>
          <p className="body mt-5 mb-0">
            About five minutes, one question at a time. Your answers are your starting point: after each module you answer the same five statements, so you can see your before and after. Everything but those five is optional, and reports only ever show group numbers.
          </p>
          {prev && <p className="mt-4 mb-0 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>Baseline saved {new Date(prev.at).toLocaleDateString()}. You can update your profile; the baseline stays as first recorded.</p>}
          <div className="mt-10 sheet-rule pt-8">
            <IntakeSteps initial={init} next={safeNext} />
          </div>
        </div>
      </section>
    </div>
  );
}
