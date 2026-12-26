"use client";
import { useState } from "react";
import { SHIFT_ITEMS, SCALE, SCALE_ANCHORS, INTAKE_TEXT, AUTHENTIC_HAPPINESS } from "@/lib/feedback";

/** One silent retry, then a visible error with Retry (loud failure). */
async function send(endpoint: string, body: unknown) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = new Error(j.error ?? "Couldn't save. Try again.") as Error & { status: number };
        e.status = r.status;
        if (r.status < 500 || i === 1) throw e;
        continue;
      }
      return j;
    } catch (e) {
      if ((e as { status?: number }).status || i === 1) throw e;
    }
  }
}

type Mode = "intake" | "after";

/**
 * The workbook form for the feedback loop. "intake": the onboarding baseline (profile + the five statements).
 * "after": the same five statements after a piece of material, plus worth, one change and one fix.
 * Styled with currentColor and the surrounding theme, so it sits on a Vantage sheet or the military parchment.
 */
export function ShiftForm({ endpoint, mode, extra, initial, done, questions }: { questions?: { id: string; label: string; note?: string }[]; endpoint: string; mode: Mode; extra?: Record<string, unknown>; initial?: Record<string, string | number | null>; done?: string }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(initial ?? {}).map(([k, x]) => [k, x == null ? "" : String(x)])));
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const set = (k: string, x: string) => setV((o) => ({ ...o, [k]: x }));
  const field: React.CSSProperties = { font: "inherit", fontSize: 16, color: "inherit", background: "var(--fb-inset, rgba(0,0,0,.06))", border: "none", borderBottom: "1px solid currentColor", padding: "10px 12px", width: "100%", boxSizing: "border-box" };
  const label: React.CSSProperties = { fontSize: 14, fontWeight: 500, display: "block", marginBottom: 6 };
  const help: React.CSSProperties = { fontSize: 13, opacity: 0.75, margin: "4px 0 0" };

  async function go() {
    setState("busy");
    try {
      const r = await send(endpoint, { ...v, ...extra });
      if (r?.redirect) return void (window.location.href = r.redirect);
      setState("done");
    } catch (e) {
      setMsg((e as Error).message);
      setState("error");
    }
  }
  if (state === "done") return <p role="status" style={{ margin: 0, fontWeight: 500 }}>{done ?? "Saved. Thank you."}</p>;

  const scale = (name: string, text: string) => (
    <fieldset key={name} style={{ border: "none", margin: 0, padding: "14px 0 0", minWidth: 0 }}>
      <legend style={{ fontSize: 16, padding: "14px 0 0", marginBottom: 10, width: "100%", borderTop: "1px solid color-mix(in srgb, currentColor 25%, transparent)" }}>{text}</legend>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="radiogroup">
        {SCALE.map((n) => {
          const on = v[name] === String(n);
          return (
            <label key={n} style={{ position: "relative", minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid currentColor", cursor: "pointer", fontWeight: 500, background: on ? "currentColor" : "transparent" }}>
              <input type="radio" name={name} value={n} checked={on} onChange={() => set(name, String(n))} style={{ position: "absolute", opacity: 0, inset: 0, margin: 0, cursor: "pointer" }} />
              <span style={{ color: on ? "var(--fb-on, #fff)" : "inherit", mixBlendMode: on ? "normal" : undefined }}>{n}</span>
            </label>
          );
        })}
      </div>
      <p style={{ ...help, display: "flex", justifyContent: "space-between", maxWidth: 360 }}><span>1 · {SCALE_ANCHORS[0]}</span><span>7 · {SCALE_ANCHORS[1]}</span></p>
    </fieldset>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }} style={{ display: "grid", gap: 20 }}>
      {mode === "intake" && (
        <>
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))" }}>
            <div><label style={label} htmlFor="fb-age">Age</label><input id="fb-age" inputMode="numeric" style={field} value={v.age ?? ""} onChange={(e) => set("age", e.target.value)} /></div>
            <div><label style={label} htmlFor="fb-city">Home city</label><input id="fb-city" style={field} value={v.city ?? ""} onChange={(e) => set("city", e.target.value)} /></div>
            <div><label style={label} htmlFor="fb-state">Home state</label><input id="fb-state" style={field} value={v.state ?? ""} onChange={(e) => set("state", e.target.value)} /></div>
          </div>
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
            <div><label style={label} htmlFor="fb-sn">Supervisor or mentor&apos;s name</label><input id="fb-sn" style={field} value={v.supervisor_name ?? ""} onChange={(e) => set("supervisor_name", e.target.value)} /></div>
            <div><label style={label} htmlFor="fb-se">Their email</label><input id="fb-se" type="email" style={field} value={v.supervisor_email ?? ""} onChange={(e) => set("supervisor_email", e.target.value)} /><p style={help}>Only used to ask them, with your OK, how they see your progress.</p></div>
          </div>
          {INTAKE_TEXT.map((f) => (
            <div key={f.name}>
              <label style={label} htmlFor={`fb-${f.name}`}>{f.label}</label>
              <textarea id={`fb-${f.name}`} rows={3} style={{ ...field, resize: "vertical" }} value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} />
              {"help" in f && f.help && <p style={help}>{f.help}</p>}
            </div>
          ))}
          <div>
            <label style={label} htmlFor="fb-pers">Personality and strengths results (optional)</label>
            <p style={{ ...help, margin: "0 0 8px" }}>
              Take any of the free questionnaires at <a href={AUTHENTIC_HAPPINESS.url} target="_blank" rel="noreferrer">{AUTHENTIC_HAPPINESS.name}</a> (we suggest {AUTHENTIC_HAPPINESS.suggested.join(", ")}), then paste your top results here.
            </p>
            <textarea id="fb-pers" rows={3} style={{ ...field, resize: "vertical" }} value={v.personality ?? ""} onChange={(e) => set("personality", e.target.value)} placeholder="e.g. Top 5 strengths: …" />
          </div>
          <p style={{ margin: "8px 0 0", fontWeight: 500 }}>Where you stand today</p>
        </>
      )}
      <div>{SHIFT_ITEMS.map((it) => scale(`r_${it.id}`, it.text))}</div>
      {mode === "after" && (
        <>
          {questions?.map((q) => (
            <div key={q.id}>
              <label style={label} htmlFor={`fb-q-${q.id}`}>{q.label}</label>
              <textarea id={`fb-q-${q.id}`} rows={2} style={{ ...field, resize: "vertical" }} value={v[`q_${q.id}`] ?? ""} onChange={(e) => set(`q_${q.id}`, e.target.value)} />
              {q.note && <p style={help}>{q.note}</p>}
            </div>
          ))}
          {scale("worth", "This was worth my time.")}
          <div><label style={label} htmlFor="fb-change">What will you do differently this week?</label><textarea id="fb-change" rows={2} style={{ ...field, resize: "vertical" }} value={v.change_text ?? ""} onChange={(e) => set("change_text", e.target.value)} /></div>
          <div><label style={label} htmlFor="fb-fix">What should change in this material?</label><textarea id="fb-fix" rows={2} style={{ ...field, resize: "vertical" }} value={v.fix_text ?? ""} onChange={(e) => set("fix_text", e.target.value)} /><p style={help}>Read only in groups of five or more, never with your name.</p></div>
        </>
      )}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button type="submit" disabled={state === "busy"} style={{ minHeight: 48, padding: "0 26px", font: "inherit", fontWeight: 500, border: "1px solid currentColor", background: "currentColor", cursor: "pointer" }}>
          <span style={{ color: "var(--fb-on, #fff)" }}>{state === "busy" ? "Saving…" : state === "error" ? "Retry" : mode === "intake" ? "Save my baseline" : "Send feedback"}</span>
        </button>
        {state === "error" && <p role="alert" style={{ margin: 0 }}>{msg}</p>}
      </div>
    </form>
  );
}
