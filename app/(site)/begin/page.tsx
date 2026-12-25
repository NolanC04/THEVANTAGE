import { redirect } from "next/navigation";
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
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] grid md:grid-cols-2 gap-16 items-start">
      <div>
        <p className="eyebrow">Sign in</p>
        <h1 className="h2 mt-6">Your email, once.</h1>
        <p className="body mt-8 max-w-[30rem]">One link signs you in, and you stay signed in on this device. Your answers go to an Almanac that stays yours.</p>
      </div>
      <div>
        {sp.error && ERRORS[sp.error] && <p role="alert" className="error mb-8">{ERRORS[sp.error]}</p>}
        <SignInForm next={`/welcome?to=${encodeURIComponent(next)}`} dev={devAuth()} google={await googleSignInEnabled()} />
      </div>
    </section>
  );
}
