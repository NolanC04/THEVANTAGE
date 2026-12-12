"use client";
import { useState } from "react";
import { postJSON } from "@/lib/airman/fetchWithRetry";

export interface LineupOpt { k: number; name: string; modules: string }

/** Tick the lineups (three modules each) a cohort may run. */
function Checks({ opts, value, onChange }: { opts: LineupOpt[]; value: number[]; onChange: (v: number[]) => void }) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
      {opts.map((o) => (
        <label key={o.k} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 14, lineHeight: 1.4 }}>
          <input type="checkbox" checked={value.includes(o.k)} onChange={(e) => onChange(e.target.checked ? [...value, o.k].sort((a, b) => a - b) : value.filter((x) => x !== o.k))} style={{ width: 20, height: 20, accentColor: "var(--color-primary)" }} />
          <span><b>L{o.k} {o.name}</b><br /><span className="help">{o.modules}</span></span>
        </label>
      ))}
    </fieldset>
  );
}

/** Loud failure: one silent retry (postJSON), then a visible message and Retry. */
function useSave() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [retryable, setRetryable] = useState(false);
  async function save(body: Record<string, unknown>, reloadOnDone = true) {
    setState("busy");
    setMsg("");
    try {
      const r = await postJSON<{ message?: string }>("/api/airman/admin", body);
      if (reloadOnDone && !r?.message) return window.location.reload();
      setMsg(r?.message ?? "Saved.");
      setState("done");
    } catch (e) {
      const status = (e as { status?: number }).status;
      setRetryable(!status || status >= 500);
      setMsg((e as Error).message);
      setState("error");
    }
  }
  return { state, msg, retryable, save };
}

export function LineupPicker({ classId, opts, current }: { classId: string; opts: LineupOpt[]; current: number[] }) {
  const [v, setV] = useState(current);
  const { state, msg, retryable, save } = useSave();
  const changed = v.join() !== current.join();
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Checks opts={opts} value={v} onChange={setV} />
      {state === "error" && <p role="alert" className="err" style={{ margin: 0 }}>{retryable ? `That didn't save: ${msg}` : msg}</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" type="button" disabled={!changed || state === "busy"} onClick={() => save({ action: "cohort.lineups", class_id: classId, lineups: v })}>{state === "busy" ? "Saving…" : state === "error" && retryable ? "Retry" : "Save material set"}</button>
        <button className="btn-ghost" type="button" onClick={() => setV(opts.map((o) => o.k))}>All eight</button>
        <button className="btn-ghost" type="button" onClick={() => setV([])}>Clear</button>
      </div>
    </div>
  );
}

/** New cohort in one step: name, passphrase, lead facilitator, material set. */
export function CohortCreator({ opts, leads }: { opts: LineupOpt[]; leads: [string, string][] }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [lead, setLead] = useState("");
  const [lineups, setLineups] = useState<number[]>([]);
  const { state, msg, retryable, save } = useSave();
  if (state === "done") return <p role="status" style={{ fontWeight: 600, margin: 0 }}>{msg} <button type="button" className="btn-ghost" onClick={() => window.location.reload()}>Done</button></p>;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); save({ action: "cohort.create", name, code, facilitator_id: lead, lineups }, false); }} style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
        <div><label className="label" htmlFor="cc-name">Cohort name</label><input id="cc-name" className="in" value={name} onChange={(e) => setName(e.target.value)} /><p className="help" style={{ margin: "6px 0 0" }}>e.g. Malmstrom Pilot · Group A</p></div>
        <div><label className="label" htmlFor="cc-code">Passphrase</label><input id="cc-code" className="in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: ".12em" }} /><p className="help" style={{ margin: "6px 0 0" }}>What members type to join. 4 to 12 letters, numbers or dashes.</p></div>
        <div><label className="label" htmlFor="cc-lead">Lead facilitator</label><select id="cc-lead" className="in" value={lead} onChange={(e) => setLead(e.target.value)}>{[["", "Assign later"] as [string, string], ...leads].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      </div>
      <div style={{ display: "grid", gap: 6 }}><span className="label">Material set (optional, change any time)</span><Checks opts={opts} value={lineups} onChange={setLineups} /></div>
      {state === "error" && <p role="alert" className="err" style={{ margin: 0 }}>{retryable ? `That didn't save: ${msg}` : msg}</p>}
      <div><button className="btn" type="submit" disabled={state === "busy" || !name.trim() || !code.trim()}>{state === "busy" ? "Creating…" : state === "error" && retryable ? "Retry" : "Create cohort"}</button></div>
    </form>
  );
}
