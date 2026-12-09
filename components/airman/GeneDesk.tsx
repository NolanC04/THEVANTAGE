"use client";
import { useState } from "react";
import { postJSON } from "@/lib/airman/fetchWithRetry";

const STARTERS = ["Which modules lose the most people between started and sealed?", "How do Active duty, Guard / Reserve and Civilian applicants compare?", "Where are GENE's first-read grades lowest?", "Which cohorts have no facilitator or no material set yet?"];

/** Admin "Ask GENE". Loud failure: one silent retry inside postJSON, then the error and a Retry button. */
export function GeneDesk() {
  const [q, setQ] = useState("");
  const [a, setA] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function ask(question = q) {
    if (!question.trim()) return;
    setQ(question); setBusy(true); setErr(null); setA(null);
    try { setA((await postJSON<{ answer: string }>("/api/airman/admin/gene", { question })).answer); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{STARTERS.map((s) => <button key={s} type="button" className="btn-ghost" disabled={busy} onClick={() => ask(s)} style={{ fontSize: 13 }}>{s}</button>)}</div>
      <label htmlFor="gq" className="k">YOUR QUESTION</label>
      <textarea id="gq" className="in" rows={3} value={q} onChange={(e) => setQ(e.target.value)} />
      <div><button type="button" className="btn" disabled={busy || !q.trim()} onClick={() => ask()}>{busy ? "GENE is reading…" : "Ask GENE"}</button></div>
      {err && <p role="alert" className="err" style={{ margin: 0 }}>{err} <button type="button" className="btn-ghost" onClick={() => ask()}>Retry</button></p>}
      {a && <div className="card" role="status" style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{a}</div>}
    </div>
  );
}
