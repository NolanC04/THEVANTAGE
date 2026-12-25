import type { Metadata } from "next";
import { env } from "@/lib/env";
import { PRIVACY_VERSION } from "@/lib/privacy";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  const contact = env.inquiryTo;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
      <p className="eyebrow">Version {PRIVACY_VERSION}</p>
      <h1 className="h2 mt-6">Privacy policy.</h1>
      <h2 className="h2-sm mt-12">What we collect</h2>
      <ul className="body mt-5 pl-5">
        <li>{"Your email address, to sign you in."}</li>
        <li>{"Your onboarding profile: age, city, state, goals, skills and the other answers you choose to give, including a supervisor's name and email if you enter them."}</li>
        <li>{"Your work: lesson answers, Almanac entries, the Dome, favorites and feedback."}</li>
        <li>{"Applications, preorders and newsletter sign-ups."}</li>
        <li>{"Service verification: your name, government email and the last 4 digits of your DoD ID. Full ID numbers and documents are not accepted."}</li>
        <li>{"Payments go through Stripe. We do not store card numbers."}</li>
      </ul>
      <h2 className="h2-sm mt-12">Who can see it</h2>
      <ul className="body mt-5 pl-5">
        <li>{"Your Almanac is shown only to you in the app. The people who run the database hold technical access to it."}</li>
        <li>{"The administrator can see your account, profile, applications, verification submissions and progress."}</li>
        <li>{"Reports use group numbers."}</li>
      </ul>
      <h2 className="h2-sm mt-12">Services that process it</h2>
      <ul className="body mt-5 pl-5">
        <li>{"Supabase (database and sign-in), Vercel (hosting), Stripe (payments), Resend (email), Anthropic (when you ask GENE, your answer is sent to produce the reply), and PostHog (page views on public pages)."}</li>
      </ul>
      <h2 className="h2-sm mt-12">Your choices</h2>
      <ul className="body mt-5 pl-5">
        <li>{"We email newsletters and updates only if you say yes. Every one has an unsubscribe link."}</li>
        <li>{"We do not sell your information. Nothing about you is licensed to anyone without your written consent."}</li>
        <li>{"To see, correct or delete your information, contact the address below. The military segment also lets you export or delete your Almanac yourself."}</li>
      </ul>
      <p className="body mt-10">Contact: {contact ? <a href={`mailto:${contact}`}>{contact}</a> : "through the Organizations form."}</p>
    </section>
  );
}
