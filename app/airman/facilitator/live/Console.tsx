"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchWithRetry, postJSON, LoudFailure } from "@/lib/airman/fetchWithRetry";
import { LoudError } from "@/components/airman/LoudError";

type Step = { i: number; t: string; min: number; label: string; learner: string; cue: string };
type Live = { id: string; code: string; step: number; steps: Step[]; joined: number } | null;

/** Facilitator console: pushes one step at a time to every joined phone. */
export function Console({ id }: { id?: string }) {
  const [live, setLive] = useState<Live | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const r = await fetchWithRetry<{ live: Live }>(`/api/airman/class/live${id ? `?id=${encodeURIComponent(id)}` : ""}`);
      setLive(r.live);
      setErr(null);
    } catch (e) {
      setErr(e instanceof LoudFailure ? e.message : "The class didn't load.");
    }
  }, [id]);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 5000);
    return () => clearInterval(t);
  }, [load]);
  async function push(step: number) {
    if (!live) return;
    setBusy(true);
    try {
      await postJSON("/api/airman/class/step", { id: live.id, step });
      await load();
    } catch (e) {
      setErr(e instanceof LoudFailure ? e.message : "That push didn't go through.");
    } finally {
      setBusy(false);
    }
  }
  if (err) return <LoudError message={err} onRetry={() => void load()} />;
  if (live === undefined) return <p className="help" role="status">Loading the class…</p>;
  if (live === null) return <p className="card" style={{ margin: 0 }}>No open lineup class. Start one from Class with a session number (P1–P8), then come back here.</p>;
  const cur = live.steps[live.step];
  const next = live.steps[live.step + 1];
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0,1fr)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span className="k">CLASS {live.code}</span>
        <span className="k">{live.joined} JOINED</span>
      </div>
      <section className="card" style={{ display: "grid", gap: 10 }}>
        <span className="k">ON EVERY PHONE NOW · {cur.t} · {cur.min} MIN</span>
        <h1 style={{ fontSize: 26, margin: 0 }}>{cur.label}</h1>
        <p style={{ margin: 0 }}>Phones show: {cur.learner}</p>
        <p className="help" style={{ margin: 0, fontStyle: "italic" }}>Cue: {cur.cue}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-ghost" disabled={busy || live.step === 0} onClick={() => void push(live.step - 1)}>Back</button>
          <button className="btn" disabled={busy || !next} onClick={() => void push(live.step + 1)}>{next ? `Push next: ${next.label}` : "End of the night"}</button>
        </div>
      </section>
      <ol className="card" style={{ margin: 0, paddingLeft: 28, lineHeight: 1.9 }} aria-label="Run of show">
        {live.steps.map((s) => (
          <li key={s.i} aria-current={s.i === live.step ? "step" : undefined} style={{ fontWeight: s.i === live.step ? 700 : 400, opacity: s.i < live.step ? 0.6 : 1 }}>
            <button type="button" onClick={() => void push(s.i)} disabled={busy} style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "inherit", cursor: "pointer", textAlign: "left" }}>
              {s.t} · {s.label} · {s.min} min
            </button>
          </li>
        ))}
      </ol>
      <p className="help" style={{ margin: 0 }}>Times are a draft. [NOLAN: confirm the evening&apos;s timings]</p>
    </div>
  );
}
