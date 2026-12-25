import { redirect } from "next/navigation";
import { currentProfile, devAuth, homeOf, audit } from "@/lib/airman/auth";
import { cohortForCode, addToCohort } from "@/lib/airman/cohorts";
import { Logo, Wordmark } from "@/components/airman/Logo";
import { Footer } from "@/components/airman/Footer";
import { SignIn } from "./SignIn";
import { AapexFree } from "@/components/AapexFree";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; code?: string }> }) {
  const { error, code: rawCode } = await searchParams;
  const p = await currentProfile();
  const cohort = rawCode ? await cohortForCode(rawCode) : null;
  if (p) {
    // Already signed in: a cohort code adds this profile to that cohort, then home.
    if (cohort && p.role !== "comparison" && (await addToCohort(p.id, cohort.classId))) await audit(p, "cohort.joined", cohort.classId, { code: cohort.code });
    redirect(homeOf(p.role));
  }
  return (
    <>
      <main className="page" style={{ paddingTop: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
          <Logo size={72} />
          <Wordmark heading />
        </div>
        <div style={{ marginTop: 24 }}><AapexFree href="#signin" /></div>
        <div id="signin" className="card" style={{ marginTop: 24 }}>
          {error === "invite" && <p role="alert" className="err" style={{ marginTop: 0 }}>That account isn&apos;t set up yet. Ask your facilitator for an invite code.</p>}
          {error === "link" && <p role="alert" className="err" style={{ marginTop: 0 }}>That sign-in link expired. Send a new one.</p>}
          {rawCode && !cohort && <p role="alert" className="err" style={{ marginTop: 0 }}>That cohort code isn&apos;t active. Check it with your facilitator.</p>}
          {cohort && <p style={{ marginTop: 0 }}>Joining <b>{cohort.name ?? cohort.code}</b>. New here? Enter your email and agree below. Been here before? Use the one-tap email link.</p>}
          <SignIn dev={devAuth()} initialCode={cohort?.code ?? ""} needsCode={error === "invite"} />
        </div>
      </main>
      <Footer />
    </>
  );
}
