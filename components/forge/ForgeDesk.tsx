"use client";
import { useState } from "react";
import { OPERATIONS_PUBLIC as OPERATIONS } from "@/lib/forge/operations";

type Target = { value: string; label: string; group?: string };
type Result = { summary: string; rationale: string; evidence_used: string[]; gaps: string[]; changes: Record<string, unknown>; promptSource: "locked" | "draft"; proposals?: number; draftId?: string | null };

/** One silent retry on a network or server error, then a visible error with Retry (loud failure). */
async function send(endpoint: string, body: unknown): Promise<Result> {
  let last: Error = new Error("Couldn't reach FORGE.");
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({ error: "FORGE took too long or returned nothing. Narrow the direction and run again." }));
      if (r.ok) return j;
      last = new Error(j.error ?? `FORGE failed (${r.status}).`);
      if (r.status < 500) break;
    } catch (e) {
      last = e as Error;
    }
  }
  throw last;
}

/**
 * The FORGE desk: pick a piece, an operation, give direction or paste new material, run.
 * FORGE gathers the evidence itself (feedback in group numbers, progress, version notes) and files a proposal
 * into the review queue below. Nothing changes until you approve it there.
 */
export function ForgeDesk({ endpoint, targets, targetKey, queueHref, queueLabel }: { endpoint: string; targets: Target[]; targetKey: "module" | "program-module"; queueHref: string; queueLabel: string }) {
  const [target, setTarget] = useState(targets[0]?.value ?? "");
  const [operation, setOperation] = useState<string>("refine");
  const [direction, setDirection] = useState("");
  const [source, setSource] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const field: React.CSSProperties = { font: "inherit", fontSize: 16, color: "inherit", background: "var(--fb-inset, rgba(0,0,0,.06))", border: "none", borderBottom: "1px solid currentColor", padding: "10px 12px", width: "100%", boxSizing: "border-box" };
  const label: React.CSSProperties = { fontSize: 13, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", display: "block", marginBottom: 6 };
  const groups = [...new Set(targets.map((t) => t.group ?? ""))];

  async function go() {
    setState("busy");
    setErr("");
    setRes(null);
    try {
      const body = targetKey === "module" ? { module: Number(target) } : { program: target.split("#")[0], module: Number(target.split("#")[1]) };
      setRes(await send(endpoint, { ...body, operation, direction, source }));
      setState("idle");
    } catch (e) {
      setErr((e as Error).message);
      setState("error");
    }
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form onSubmit={(e) => { e.preventDefault(); go(); }} style={{ display: "grid", gap: 18 }}>
        <div>
          <label style={label} htmlFor="forge-target">Material</label>
          <select id="forge-target" value={target} onChange={(e) => setTarget(e.target.value)} style={{ ...field, minHeight: 48 }}>
            {groups.map((g) => (g ? <optgroup key={g} label={g}>{targets.filter((t) => t.group === g).map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</optgroup> : targets.filter((t) => !t.group).map((t) => <option key={t.value} value={t.value}>{t.label}</option>)))}
          </select>
        </div>
        <fieldset style={{ border: "none", margin: 0, padding: 0, minWidth: 0 }}>
          <legend style={label}>Operation</legend>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(min(230px, 100%), 1fr))" }}>
            {OPERATIONS.map((o) => (
              <label key={o.id} style={{ display: "grid", gap: 4, padding: "12px 14px", border: "1px solid currentColor", cursor: "pointer", background: operation === o.id ? "var(--fb-inset, rgba(0,0,0,.08))" : "transparent", boxShadow: operation === o.id ? "inset 3px 0 0 currentColor" : undefined }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                  <input type="radio" name="forge-op" value={o.id} checked={operation === o.id} onChange={() => setOperation(o.id)} />{o.label}
                </span>
                <span style={{ fontSize: 14, opacity: 0.8 }}>{o.does}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label style={label} htmlFor="forge-dir">Your direction</label>
          <textarea id="forge-dir" rows={3} style={{ ...field, resize: "vertical" }} value={direction} onChange={(e) => setDirection(e.target.value)} placeholder="What you want changed and why. Leave blank to let the evidence lead." />
        </div>
        <div>
          <label style={label} htmlFor="forge-src">New information (optional)</label>
          <textarea id="forge-src" rows={4} style={{ ...field, resize: "vertical" }} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Paste research, notes, a transcript or an article to work in." />
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
          <button type="submit" disabled={state === "busy" || !target} style={{ minHeight: 48, padding: "0 26px", font: "inherit", fontWeight: 600, border: "1px solid currentColor", background: "currentColor", cursor: "pointer" }}>
            <span style={{ color: "var(--fb-on, #fff)" }}>{state === "busy" ? "FORGE is working… (up to a minute)" : state === "error" ? "Retry" : "Run FORGE"}</span>
          </button>
          <span style={{ fontSize: 14, opacity: 0.8 }}>Feedback, progress and notes for this piece are gathered automatically, in group numbers only.</span>
        </div>
        {state === "error" && <p role="alert" style={{ margin: 0, fontWeight: 600 }}>{err}</p>}
      </form>

      {res && (
        <section aria-live="polite" style={{ borderTop: "1px solid currentColor", paddingTop: 18, display: "grid", gap: 12 }}>
          <p style={{ ...label, margin: 0 }}>FORGE&apos;s proposal{res.promptSource === "draft" ? " · draft prompt (not yet locked in SIGNETOPS)" : ""}</p>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{res.summary || "No summary given."}</p>
          <p style={{ margin: 0 }}>{res.rationale}</p>
          {res.evidence_used.length > 0 && <div><p style={{ ...label, margin: "0 0 4px" }}>Evidence it acted on</p><ul style={{ margin: 0, paddingLeft: 18 }}>{res.evidence_used.map((e, i) => <li key={i}>{e}</li>)}</ul></div>}
          {res.gaps.length > 0 && <div><p style={{ ...label, margin: "0 0 4px" }}>Gaps left for you</p><ul style={{ margin: 0, paddingLeft: 18 }}>{res.gaps.map((g, i) => <li key={i}><code>{g}</code></li>)}</ul></div>}
          {Object.keys(res.changes).length === 0 ? (
            <p style={{ margin: 0 }}>No change proposed: FORGE judged the evidence doesn&apos;t justify one. Nothing was filed.</p>
          ) : (
            <p style={{ margin: 0 }}>Filed for your review ({Object.keys(res.changes).join(", ")}). <a href={queueHref}>{queueLabel} →</a></p>
          )}
        </section>
      )}
    </div>
  );
}
