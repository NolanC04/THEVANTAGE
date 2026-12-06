"use client";
// Operating Model v1.0 activities: First Call, framework + dilemmas 2-5, and the three-question check.
import { useState } from "react";
import { postJSON } from "@/lib/airman/fetchWithRetry";
import type { Dilemma, Framework } from "@/lib/airman/program";

export type DilemmaAnswer = { i: number; choice: number; why: string };
type LearnerDilemma = Omit<Dilemma, "tension"> & { tension?: string };

/** One dilemma: pick, write one line of why, lock. The tension shows only after you commit. */
export function DilemmaCard({ n, i, d, answer, onLocked, label, disabled }: { n: number; i: number; d: LearnerDilemma; answer?: DilemmaAnswer; onLocked: (a: DilemmaAnswer, tension: string) => void; label: string; disabled?: boolean }) {
  const [pick, setPick] = useState<number | null>(answer?.choice ?? null);
  const [why, setWhy] = useState(answer?.why ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const locked = Boolean(answer);
  return (
    <div className="card-activity" style={{ display: "grid", gap: 8 }}>
      <span className="k">{label}</span>
      <p className="serif" style={{ fontSize: 18, margin: 0 }}>{d.scenario}</p>
      <div role="radiogroup" aria-label="Your pick" style={{ display: "grid", gap: 8 }}>
        {d.options.map((o, k) => (
          <label key={k} className="card" style={{ display: "flex", gap: 10, padding: 12, alignItems: "center", borderColor: locked && answer!.choice === k ? "var(--color-primary)" : undefined }}>
            <input type="radio" name={`d-${n}-${i}`} checked={pick === k} disabled={locked || disabled} onChange={() => setPick(k)} /> {o}
          </label>
        ))}
      </div>
      {locked ? (
        <>
          <p style={{ margin: 0 }}><b>Your why:</b> {answer!.why}</p>
          {d.tension && <p className="serif" style={{ margin: 0, borderLeft: "3px solid var(--color-primary)", paddingLeft: 10 }}>{d.tension}</p>}
        </>
      ) : (
        <>
          <label className="label" htmlFor={`why-${n}-${i}`}>One line of why</label>
          <input id={`why-${n}-${i}`} className="in" value={why} disabled={disabled} onChange={(e) => { setWhy(e.target.value); setErr(""); }} placeholder="Because…" />
          {err && <p role="alert" className="err">{err}</p>}
          <button className="btn" disabled={busy || disabled} onClick={async () => {
            if (pick == null) return setErr("Pick one option first.");
            if (!why.trim()) return setErr("Write one line of why. One honest sentence is enough.");
            setBusy(true);
            try {
              const r = await postJSON<{ tension: string }>(`/api/airman/modules/${n}/dilemma`, { i, choice: pick, why });
              onLocked({ i, choice: pick, why }, r.tension);
            } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
          }}>{err ? "Retry" : busy ? "Locking…" : "Lock my call"}</button>
        </>
      )}
    </div>
  );
}

/** The module's framework, worked by hand. Saved to the learner's own entry. */
export function Workbench({ n, fw, saved, sealed }: { n: number; fw: Framework; saved: Record<string, unknown> | null; sealed: boolean }) {
  type Item = { text: string; zone?: number; x?: number; y?: number };
  const init: Item[] = (saved?.items as Item[] | undefined) ?? (fw.items ?? []).map((t) => ({ text: t }));
  const [items, setItems] = useState<Item[]>(init.length ? init : [{ text: "" }]);
  const [steps, setSteps] = useState<string[]>((saved?.steps as string[] | undefined) ?? (fw.steps ?? []).map(() => ""));
  const [levels, setLevels] = useState<number[]>((saved?.levels as number[] | undefined) ?? (fw.levers ?? [fw.items_prompt ?? "This"]).map(() => 3));
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">(saved ? "saved" : "idle");
  const [err, setErr] = useState("");
  const set = (k: number, patch: Partial<Item>) => { setItems((xs) => xs.map((x, j) => (j === k ? { ...x, ...patch } : x))); setState("idle"); };
  return (
    <div className="card-activity" style={{ display: "grid", gap: 10 }}>
      <span className="k">FRAMEWORK · {fw.name.toUpperCase()}</span>
      <p style={{ margin: 0 }}>{fw.instruction}</p>
      {fw.items_prompt && <p className="help" style={{ margin: 0 }}>{fw.items_prompt}</p>}
      {(fw.kind === "sort" || fw.kind === "map") && (
        <div style={{ display: "grid", gap: 8 }}>
          {items.map((it, k) => (
            <div key={k} className="card" style={{ padding: 10, display: "grid", gap: 6 }}>
              <input className="in" aria-label={`Item ${k + 1}`} value={it.text} disabled={sealed} onChange={(e) => set(k, { text: e.target.value })} placeholder="Your item" />
              {fw.kind === "sort" && fw.zones && (
                <div role="radiogroup" aria-label={`Where item ${k + 1} goes`} style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {fw.zones.map((z, zi) => (
                    <button key={zi} type="button" className={it.zone === zi ? "btn" : "btn-ghost"} style={{ fontSize: 13, padding: "6px 10px" }} aria-pressed={it.zone === zi} disabled={sealed} onClick={() => set(k, { zone: zi })}>{z}</button>
                  ))}
                </div>
              )}
              {fw.kind === "map" && fw.axes && fw.axes.map((ax, ai) => (
                <label key={ai} className="help" style={{ display: "grid", gap: 2 }}>{ax}
                  <input type="range" min={1} max={5} step={1} value={(ai === 0 ? it.x : it.y) ?? 3} disabled={sealed} onChange={(e) => set(k, ai === 0 ? { x: Number(e.target.value) } : { y: Number(e.target.value) })} />
                </label>
              ))}
            </div>
          ))}
          {!sealed && <button type="button" className="btn-ghost" onClick={() => setItems((xs) => [...xs, { text: "" }])}>Add an item</button>}
        </div>
      )}
      {fw.kind === "scale" && (fw.levers ?? [fw.items_prompt ?? "This"]).map((lv, k) => (
        <label key={k} style={{ display: "grid", gap: 4 }}>
          <span>{lv}</span>
          <input type="range" min={1} max={5} step={1} value={levels[k] ?? 3} disabled={sealed} onChange={(e) => { setLevels((l) => l.map((v, j) => (j === k ? Number(e.target.value) : v))); setState("idle"); }} />
          <span className="help">{fw.scale?.[0]} ← {levels[k] ?? 3} → {fw.scale?.[1]}</span>
        </label>
      ))}
      {fw.kind === "sequence" && (fw.steps ?? []).map((st, k) => (
        <label key={k} style={{ display: "grid", gap: 4 }}>
          <span className="label">{k + 1}. {st}</span>
          <textarea className="in" rows={2} value={steps[k] ?? ""} disabled={sealed} onChange={(e) => { setSteps((s) => s.map((v, j) => (j === k ? e.target.value : v))); setState("idle"); }} />
        </label>
      ))}
      {state === "saved" && <p className="serif" style={{ margin: 0, borderLeft: "3px solid var(--color-primary)", paddingLeft: 10 }}>{fw.reveal}</p>}
      {err && <p role="alert" className="err">{err}</p>}
      {!sealed && <button className="btn" disabled={state === "busy"} onClick={async () => {
        const data = fw.kind === "sequence" ? { steps } : fw.kind === "scale" ? { levels } : { items: items.filter((i) => i.text.trim()) };
        if (fw.kind === "sequence" ? steps.every((s) => !s.trim()) : fw.kind !== "scale" && !items.some((i) => i.text.trim())) return setErr("Add at least one answer first.");
        setState("busy"); setErr("");
        try { await postJSON(`/api/airman/modules/${n}/framework`, { data }); setState("saved"); } catch (e) { setErr((e as Error).message); setState("error"); }
      }}>{state === "error" ? "Retry" : state === "saved" ? "Saved · save again" : "Save to my Almanac"}</button>}
    </div>
  );
}

/** Three questions from memory, after the Bridge. Saved once; never marked right or wrong. */
export function Check({ n, questions, saved, firstCall }: { n: number; questions: string[]; saved: string[] | null; firstCall: string | null }) {
  const [answers, setAnswers] = useState<string[]>(saved ?? questions.map(() => ""));
  const [done, setDone] = useState(Boolean(saved));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="card-activity" style={{ display: "grid", gap: 10 }}>
      <span className="k">FROM MEMORY · THREE QUESTIONS</span>
      {firstCall && <p className="help" style={{ margin: 0 }}>Your first call, before the teaching: {firstCall}</p>}
      {questions.map((q, k) => (
        <label key={k} style={{ display: "grid", gap: 4 }}>
          <span className="serif" style={{ fontSize: 17 }}>{q}</span>
          {done ? <p style={{ margin: 0 }}>{answers[k]}</p> : <textarea className="in" rows={2} value={answers[k]} onChange={(e) => { setAnswers((a) => a.map((v, j) => (j === k ? e.target.value : v))); setErr(""); }} />}
        </label>
      ))}
      {err && <p role="alert" className="err">{err}</p>}
      {!done && <button className="btn" disabled={busy} onClick={async () => {
        if (answers.some((a) => !a.trim())) return setErr("Answer all three from memory first. A line each is enough.");
        setBusy(true);
        try { await postJSON(`/api/airman/modules/${n}/check`, { answers }); setDone(true); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
      }}>{err ? "Retry" : busy ? "Saving…" : "Save my answers"}</button>}
      {done && <p className="help" style={{ margin: 0 }}>Saved to your Almanac. GENE reads these with your Bridge.</p>}
    </div>
  );
}
