import Link from "next/link";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ActionForm } from "@/components/ActionForm";
import { AapexFree } from "@/components/AapexFree";

export const metadata: Metadata = { title: "Military and veterans", description: "AAPEX is free for active duty service members and veterans." };
export const dynamic = "force-dynamic";

export default async function Military({ searchParams }: { searchParams: Promise<{ confirmed?: string; invalid?: string }> }) {
  const sp = await searchParams;
  const m = await currentMember();
  const sent = m && !m.verification_type ? await store().get<{ status: string; gov_email: string | null; email_confirmed_at: string | null }>("service_submissions", { member_id: m.id }) : null;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[880px]">
      <p className="eyebrow">Active duty and veterans</p>
      <h1 className="h2 mt-6">AAPEX is free for those who serve and have served.</h1>
      <div className="mt-10"><AapexFree href={m?.verified_military ? "/programs/aapex" : "#verify"} /></div>
      <div id="verify" className="rule-top mt-14 pt-10">
        <h2 className="h2-sm">Verify your service</h2>
        {sp.confirmed && <p role="status" className="title text-[24px] mt-6">Email confirmed. Your submission is waiting for review.</p>}
        {sp.invalid && <p role="alert" className="error mt-6">That link is no longer valid. Submit again below.</p>}
        {!m ? (
          <Link className="btn-gold mt-8" href="/begin?next=/military">Begin with your email</Link>
        ) : m.verification_type ? (
          <p className="title text-[24px] mt-6">Verified. <Link href="/programs/aapex">Open AAPEX</Link>.</p>
        ) : (
          <>
            {sent && <p role="status" className="body mt-6">{sent.status === "declined" ? "Your last submission wasn't approved. You can send it again." : sent.gov_email && !sent.email_confirmed_at ? `Check ${sent.gov_email} for the confirmation link. If it doesn't arrive, your network may be blocking it.` : "Your submission is waiting for review."}</p>}
            <p className="body mt-6">Send your government email and the last 4 digits of your DoD ID. Never send the full number or a photo of your ID. Veterans without a .mil or .gov address can leave the email blank and will be reviewed by hand.</p>
            <div className="mt-8">
              <ActionForm endpoint="/api/verify/service" columns={2} submit="Submit for review" success="Sent. If you gave a government email, open the link we sent there." fields={[
                { name: "full_name", label: "Full name", autoComplete: "name" },
                { name: "service", label: "Service status", type: "select", options: ["Serving", "Veteran"] },
                { name: "gov_email", label: "Government email (.mil or .gov)", type: "email", required: false },
                { name: "dod_last4", label: "DoD ID, last 4 digits only" },
              ]} />
            </div>
          </>
        )}
      </div>
      <div className="rule-top mt-16 pt-12">
        <p className="eyebrow">Live cohorts</p>
        <h2 className="h2-sm mt-6">Work through AAPEX with a facilitator and a small group.</h2>
        <p className="body mt-6">Eight four-hour sessions across a year, voluntary and off duty, with a private Almanac that stays yours. Cohorts are joined by invite code from your facilitator. Nothing in a cohort is sold.</p>
        <div className="mt-8"><Link className="btn-line" href="/airman">Enter with an invite code</Link></div>
      </div>
      <p className="mt-12 text-[13px]" style={{ color: "var(--color-dim)" }}>The Vantage is an independent educational program. Service is mentioned as plain fact; nothing here implies endorsement by the Department of Defense or any branch.</p>
    </section>
  );
}
