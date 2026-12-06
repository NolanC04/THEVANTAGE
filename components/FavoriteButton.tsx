"use client";
import { useState } from "react";

/** Keep a piece at the top of your library. One silent retry, then a visible error. */
export function FavoriteButton({ kind, refId, on: initial, label, signedIn }: { kind: "item" | "module" | "program" | "framework"; refId: string; on: boolean; label: string; signedIn: boolean }) {
  const [on, setOn] = useState(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (!signedIn) return null;
  async function toggle() {
    setBusy(true);
    setErr("");
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch("/api/favorites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, ref: refId }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "Couldn't save.");
        setOn(Boolean(j.on));
        setBusy(false);
        return;
      } catch (e) {
        if (i === 1) setErr((e as Error).message === "Failed to fetch" ? "Couldn't reach us. Retry." : (e as Error).message);
      }
    }
    setBusy(false);
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} aria-label={on ? `Remove ${label} from your favorites` : `Keep ${label} in your favorites`} className="fav-btn">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </button>
      {err && <span role="alert" className="text-[13px]">{err}</span>}
    </span>
  );
}
