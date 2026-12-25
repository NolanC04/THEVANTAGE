import { Gap } from "@/components/Gap";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { cohortForCode, normalizeCode } from "@/lib/airman/cohorts";
import { currentCohort } from "@/lib/content";

export const metadata: Metadata = { title: "Join a Launchpad Cohort", description: "Enter the code your facilitator gave you, or sign up for the next cohort on the calendar." };
export const dynamic = "force-dynamic";

/** One code per cohort. A valid code goes straight to that cohort's sign-in, prefilled. */
export default async function JoinCohort({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const raw = (await searchParams).code;
  const cohort = raw ? await cohortForCode(raw) : null;
  if (cohort) redirect(`/airman?code=${encodeURIComponent(cohort.code)}`);
  const next = await currentCohort();
  const starts = next?.starts_on ? new Date(next.starts_on + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : null;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] grid md:grid-cols-2 gap-16 items-start">
      <div>
        <p className="eyebrow">Launchpad Cohorts</p>
        <h1 className="h2 mt-6">Join a Launchpad Cohort.</h1>
        <p className="body mt-8 max-w-[30rem]">Enter the code your facilitator gave you. It takes you to your cohort, with everything you&apos;ve already saved.</p>
      </div>
      <form method="get" action="/cohort/join" className="grid gap-8">
        {raw && <p role="alert" className="error m-0">{`"${normalizeCode(raw)}" isn't an active cohort code. Check it with your facilitator.`}</p>}
        <div className="field">
          <label htmlFor="code">Cohort code</label>
          <input id="code" name="code" autoCapitalize="characters" autoComplete="off" spellCheck={false} defaultValue={raw ? normalizeCode(raw) : ""} style={{ letterSpacing: ".2em" }} required />
        </div>
        <div><button className="btn-gold" type="submit">Go to my cohort</button></div>
      </form>
      <div className="md:col-span-2 rule-top pt-10 grid md:grid-cols-2 gap-16">
        <div>
          <p className="eyebrow">No code yet</p>
          <h2 className="h2-sm mt-4">Sign up against the calendar.</h2>
        </div>
        <div>
          <p className="body m-0">
            {next ? <>The next cohort starts {starts ?? <Gap fallback="soon">[date]</Gap>}. Your seat includes the eight lineups.</> : <>No cohort is on the calendar yet. <Gap fallback="Dates are announced here first.">[NOLAN: next cohort dates]</Gap></>}
          </p>
          <Link className="btn-line mt-6" href="/launchpad#apply">See the calendar and apply</Link>
        </div>
      </div>
    </section>
  );
}
