import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { cohortForCode, normalizeCode } from "@/lib/airman/cohorts";

export const metadata: Metadata = { title: "Join your cohort", description: "Enter the code your facilitator gave you.", robots: { index: false } };
export const dynamic = "force-dynamic";

/** One code per cohort. A valid code goes straight to that cohort's sign-in, prefilled. */
export default async function JoinCohort({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const raw = (await searchParams).code;
  const cohort = raw ? await cohortForCode(raw) : null;
  if (cohort) redirect(`/airman?code=${encodeURIComponent(cohort.code)}`);
  return (
    <section className="wrap pt-[150px] pb-[var(--section)] grid md:grid-cols-2 gap-16 items-start">
      <div>
        <p className="eyebrow">Cohorts</p>
        <h1 className="h2 mt-6">Join your cohort.</h1>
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
    </section>
  );
}
