import { NextResponse } from "next/server";
import { currentProfile, homeOf, audit } from "@/lib/airman/auth";
import { cohortForCode, addToCohort } from "@/lib/airman/cohorts";
import { env } from "@/lib/airman/env";

// After a sign-in link sets the session: create the profile on first sign-in, join the cohort
// whose code came with the link (works even when the link opens in another browser), then go home.
export async function GET(req: Request) {
  const p = await currentProfile();
  const code = new URL(req.url).searchParams.get("cohort");
  if (!p) return NextResponse.redirect(`${env.siteUrl}/airman?error=invite${code ? `&code=${encodeURIComponent(code)}` : ""}`);
  if (code && p.role !== "comparison") {
    const cohort = await cohortForCode(code);
    if (cohort && (await addToCohort(p.id, cohort.classId))) await audit(p, "cohort.joined", cohort.classId, { code: cohort.code });
  }
  return NextResponse.redirect(`${env.siteUrl}${homeOf(p.role)}`);
}
