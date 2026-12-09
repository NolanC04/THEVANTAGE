"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fetchWithRetry, LoudFailure } from "@/lib/airman/fetchWithRetry";
import { LoudError } from "@/components/airman/LoudError";
import { LaunchpadPage } from "@/components/airman/LaunchpadPage";
import type { Page } from "@/lib/airman/launchpad";

type Current = { i: number; t: string; part: string; module: number | null; label: string; learner: string };
type Live = { code: string; step: number; total: number; current: Current; next: string | null; page: Page | null } | null;

/** Phone-first in-class view. Follows the step the facilitator pushes; checks every 5 seconds. */
export function LiveView() {
  const [live, setLive] = useState<Live | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetchWithRetry<{ live: Live }>("/api/airman/class/live");
      setLive(r.live);
      setErr(null);
    } catch (e) {
      setErr(e instanceof LoudFailure ? e.message : "The class didn't load.");
    }
  }, []);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 5000);
    return () => clearInterval(t);
  }, [load]);
  if (err) return <LoudError message={err} onRetry={() => void load()} />;
  if (live === undefined) return <p className="help" role="status">Finding your class…</p>;
  if (live === null)
    return (
      <div className="card" style={{ display: "grid", gap: 10 }}>
        <p style={{ margin: 0, fontWeight: 600 }}>You&apos;re not in a live class right now.</p>
        <Link className="btn" href="/airman/app/join">Join with the class code</Link>
      </div>
    );
  const c = live.current;
  const pct = Math.round(((live.step + 1) / live.total) * 100);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="k">LIVE · {c.t}</span>
        <span className="k">CLASS {live.code}</span>
      </div>
      <div aria-hidden="true" style={{ height: 4, background: "var(--color-border)" }}><div style={{ width: `${pct}%`, height: 4, background: "var(--color-primary)" }} /></div>
      {live.page ? (
        <LaunchpadPage key={live.step} page={live.page} live />
      ) : (
        <>
          <span className="k">{c.label.toUpperCase()}</span>
          <h1 style={{ fontSize: 26, margin: 0 }}>{c.learner}</h1>
        </>
      )}
      {live.next && <p className="help" style={{ margin: 0 }}>Next: {live.next}. Your facilitator moves the room.</p>}
    </div>
  );
}
