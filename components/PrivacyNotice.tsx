"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PRIVACY_VERSION } from "@/lib/privacy";

const KEY = "vantage-privacy";
const NEWS = "vantage-news";

const record = () => {
  let news = false;
  try { news = localStorage.getItem(NEWS) === "1"; } catch {}
  return fetch("/api/privacy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ news }) })
    .then((r) => r.json()).then((r) => { if (r.subscribed) try { localStorage.removeItem(NEWS); } catch {} })
    .catch(() => {});
};

/** Shown until accepted once on this device; a signed-in member's acceptance is also recorded. */
export function PrivacyNotice() {
  const [show, setShow] = useState(false);
  const [news, setNews] = useState(false);
  useEffect(() => {
    let seen: string | null = null;
    try { seen = localStorage.getItem(KEY); } catch {}
    setShow(seen !== PRIVACY_VERSION);
    if (seen === PRIVACY_VERSION) record();
  }, []);
  if (!show) return null;
  return (
    <div role="dialog" aria-label="Privacy" className="fixed bottom-0 left-0 right-0 z-50 px-4 py-2 md:p-4" style={{ background: "#001F11", color: "#F2EEE3", borderTop: "2px solid #C8A97E" }}>
      <div className="mx-auto max-w-[900px] flex flex-wrap items-center gap-x-2 gap-y-1 justify-between">
        <p className="m-0 text-[15px] max-w-[60ch]">We store your email and what you enter so your account works. Read the <Link href="/privacy" style={{ color: "#C8A97E" }}>privacy policy</Link>.</p>
        <label className="flex items-center gap-2 flex-1 min-w-[135px] text-[14px] min-h-[44px]"><input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} /> Email updates (optional)</label>
        <button type="button" className="btn-gold privacy-agree" onClick={() => { try { localStorage.setItem(KEY, PRIVACY_VERSION); if (news) localStorage.setItem(NEWS, "1"); } catch {} record(); setShow(false); }}>I agree</button>
      </div>
    </div>
  );
}
