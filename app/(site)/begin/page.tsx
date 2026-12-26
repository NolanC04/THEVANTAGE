import { redirect } from "next/navigation";
import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import type { Metadata } from "next";
import { currentMember, devAuth } from "@/lib/auth";
import { SignInForm } from "@/components/SignInForm";
import { googleSignInEnabled } from "@/lib/auth-providers";

export const metadata: Metadata = { title: "Sign in", description: "Email only. One link and you stay signed in." };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  link_expired: "That link expired or was already used. Send a fresh one.",
  google_unavailable: "Google sign-in isn't switched on yet. Use your email.",
  google_failed: "Google sign-in didn't complete. Try again or use your email.",
};

export default async function Begin({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next?.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/launchpad";
  if (await currentMember()) redirect(next);
  const aapex = next.startsWith("/programs/aapex") ? usd((await prices()).aapex) : null;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] grid md:grid-cols-2 gap-16 items-start">
      <div>
        <p className="eyebrow">{aapex ? "AAPEX · The keystone program" : "Sign in"}</p>
        <h1 className="h2 mt-6">{aapex ? "Start with the first module, free." : "Your email, once."}</h1>
        {aapex && (
          <>
            <p className="body mt-8 max-w-[30rem]">24 modules, self-paced. Learn to make decisions from your own values, use your real strengths on purpose, and rebuild your read of a setback so you can still move.</p>
            <p className="title text-[28px] mt-6 mb-0">{aapex} for the full program</p>
            <p className="body mt-2 mb-0 text-[16px]">Free for service members and veterans once verified.</p>
          </>
        )}
        <p className="body mt-8 max-w-[30rem]">{aapex && "Enter your email once. "}One link signs you in, and you stay signed in on this device. Your answers go to an Almanac that stays yours.</p>
      </div>
      <div>
        {sp.error && ERRORS[sp.error] && <p role="alert" className="error mb-8">{ERRORS[sp.error]}</p>}
        <SignInForm next={`/welcome?to=${encodeURIComponent(next)}`} dev={devAuth()} google={await googleSignInEnabled()} />
      </div>
    </section>
  );
}
