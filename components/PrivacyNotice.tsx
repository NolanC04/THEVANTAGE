"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PRIVACY_VERSION } from "@/lib/privacy";

const KEY = "vantage-privacy";

/** Shown until accepted once on this device; a signed-in member's acceptance is also recorded. */
export function PrivacyNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen: string | null = null;
    try { seen = localStorage.getItem(KEY); } catch {}
    setShow(seen !== PRIVACY_VERSION);
    if (seen === PRIVACY_VERSION) fetch("/api/privacy", { method: "POST" }).catch(() => {});
  }, []);
  if (!show) return null;
  return (
    <div role="dialog" aria-label="Privacy" className="fixed bottom-0 left-0 right-0 z-50 p-5" style={{ background: "#001F11", color: "#F2EEE3", borderTop: "2px solid #C8A97E" }}>
      <div className="mx-auto max-w-[900px] flex flex-wrap items-center gap-4 justify-between">
        <p className="m-0 text-[15px] max-w-[60ch]">We store your email and what you enter so your account works. Read the <Link href="/privacy" style={{ color: "#C8A97E" }}>privacy policy</Link>.</p>
        <button type="button" className="btn-gold privacy-agree" onClick={() => { try { localStorage.setItem(KEY, PRIVACY_VERSION); } catch {} fetch("/api/privacy", { method: "POST" }).catch(() => {}); setShow(false); }}>I agree</button>
      </div>
    </div>
  );
}
