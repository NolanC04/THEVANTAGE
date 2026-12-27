"use client";
import { useEffect, useState, type ReactNode } from "react";
import { postJSON } from "@/lib/client-fetch";
import { SHIFT_ITEMS, SCALE, SCALE_ANCHORS, INTAKE_TEXT, AUTHENTIC_HAPPINESS } from "@/lib/feedback";

/** Test Center questionnaires, names as published (checked 26 Dec 2026). Depression and children's measures are left off on purpose. */
const TESTS: [string, string[]][] = [
  ["Strengths and character", ["VIA Survey of Character Strengths", "Brief Strengths Test", "Grit Survey", "Gratitude Survey", "Optimism Test", "Transgression Motivations Questionnaire (forgiveness)"]],
  ["Happiness and wellbeing", ["Authentic Happiness Inventory", "General Happiness Scale", "Fordyce Emotions Questionnaire", "PANAS Questionnaire (positive and negative feeling)", "PERMA (flourishing)", "Satisfaction with Life Scale", "Approaches to Happiness", "Well-Being Survey"]],
  ["Meaning, work and people", ["Meaning in Life Questionnaire", "Work-Life Questionnaire", "Compassionate Love Scale", "Close Relationships Questionnaires", "Primals Inventory"]],
];

const DRAFT = "vantage-intake-draft";

/** The baseline, one question per screen. The five statements come first and are the only required answers. */
export function IntakeSteps({ initial, next }: { initial?: Record<string, string | number | null>; next: string }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(initial ?? {}).map(([k, x]) => [k, x == null ? "" : String(x)])));
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: string, x: string) => { setError(""); setV((o) => ({ ...o, [k]: x })); };

  // A refresh should not lose answers. Storage can be unavailable; the form works without it.
  useEffect(() => {
    try { const d = sessionStorage.getItem(DRAFT); if (d) setV((o) => ({ ...o, ...JSON.parse(d) })); } catch {}
  }, []);
  useEffect(() => {
    try { if (Object.keys(v).length) sessionStorage.setItem(DRAFT, JSON.stringify(v)); } catch {}
  }, [v]);

  const input = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`in-${name}`}>{label}</label>
      <input id={`in-${name}`} value={v[name] ?? ""} onChange={(e) => set(name, e.target.value)} {...props} />
    </div>
  );
  const area = (name: string, label: string, help?: string, placeholder?: string) => (
    <div className="field">
      <label htmlFor={`in-${name}`}>{label}</label>
      {help && <p className="mt-0 mb-3 text-[15px]">{help}</p>}
      <textarea id={`in-${name}`} rows={5} value={v[name] ?? ""} placeholder={placeholder} onChange={(e) => set(name, e.target.value)} />
    </div>
  );

  const steps: { title: string; body: ReactNode; check?: () => string }[] = [
    ...SHIFT_ITEMS.map((it) => ({
      title: it.text,
      check: () => (v[`r_${it.id}`] ? "" : "Pick a number from 1 to 7."),
      body: (
        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={it.text}>
            {SCALE.map((n) => {
              const on = v[`r_${it.id}`] === String(n);
              return (
                <button key={n} type="button" aria-pressed={on} onClick={() => set(`r_${it.id}`, String(n))} className="min-w-[48px] min-h-[48px] cursor-pointer" style={{ font: "inherit", border: "1.5px solid currentColor", background: on ? "var(--color-gold)" : "transparent", color: "inherit" }}>
                  {n}
                </button>
              );
            })}
          </div>
          <p className="flex justify-between max-w-[380px] text-[13px]"><span>1 · {SCALE_ANCHORS[0]}</span><span>7 · {SCALE_ANCHORS[1]}</span></p>
        </div>
      ),
    })),
    {
      title: "How old are you?",
      check: () => (v.age && !(/^\d+$/.test(v.age) && +v.age >= 16 && +v.age <= 99) ? "Age should be a whole number from 16 to 99, or leave it blank." : ""),
      body: input("age", "Age (optional)", { inputMode: "numeric" }),
    },
    { title: "Where is home?", body: <div className="grid sm:grid-cols-2 gap-6">{input("city", "City (optional)")}{input("state", "State (optional)")}</div> },
    {
      title: "Who knows your work?",
      check: () => (v.supervisor_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.supervisor_email.trim()) ? "Check that email, or leave it blank." : ""),
      body: (
        <div className="grid gap-6">
          <p className="m-0 text-[16px]">A supervisor, mentor or someone who knows your work. They help show how you&apos;ve changed, before and after. We only ask them with your OK.</p>
          {input("supervisor_name", "Their name (optional)")}
          {input("supervisor_email", "Their email (optional)", { type: "email" })}
        </div>
      ),
    },
    ...INTAKE_TEXT.map((f) => ({ title: f.label, body: area(f.name, "Your answer (optional)", "help" in f ? f.help : undefined) })),
    {
      title: "Have you taken a personality test?",
      body: (
        <div className="grid gap-5">
          <p className="m-0 text-[16px]">Optional, and it helps us understand how you work. Take any of these free questionnaires at the University of Pennsylvania&apos;s Test Center:</p>
          <p className="m-0 text-[16px] break-all"><a href={AUTHENTIC_HAPPINESS.url} target="_blank" rel="noreferrer">{AUTHENTIC_HAPPINESS.url}</a></p>
          {TESTS.map(([group, names]) => (
            <div key={group}>
              <p className="m-0 font-medium">{group}</p>
              <ul className="mt-2 mb-0 pl-5 text-[15px] leading-[1.7]">{names.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          ))}
          {area("personality", "Your results or personality type (optional)", undefined, "e.g. Top 5 strengths, or a type such as INTJ")}
        </div>
      ),
    },
  ];

  const step = steps[i];
  const last = i === steps.length - 1;
  async function forward() {
    const problem = step.check?.();
    if (problem) return setError(problem);
    setError("");
    if (!last) return setI(i + 1);
    setBusy(true);
    try {
      const r = await postJSON<{ redirect?: string }>("/api/feedback/intake", { ...v, next });
      try { sessionStorage.removeItem(DRAFT); } catch {}
      window.location.href = r.redirect ?? next;
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); forward(); }} className="grid gap-7">
      <div>
        <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} style={{ height: 6, background: "var(--color-paper-2)" }}>
          <div style={{ height: "100%", width: `${((i + 1) / steps.length) * 100}%`, background: "var(--color-gold)", transition: "width .2s" }} />
        </div>
        <p className="mono text-[12px] mt-2 mb-0">{i + 1} OF {steps.length}</p>
      </div>
      <h2 key={i} className="m-0 title text-[34px] leading-tight">{step.title}</h2>
      <div key={`b${i}`}>{step.body}</div>
      {error && <p role="alert" className="error m-0">{error}</p>}
      <div className="flex flex-wrap gap-4">
        {i > 0 && <button type="button" className="btn-line" onClick={() => { setError(""); setI(i - 1); }}>Back</button>}
        <button type="submit" className="btn-gold" disabled={busy}>{busy ? "Saving…" : !last ? "Continue" : error ? "Retry" : "Save my baseline"}</button>
      </div>
    </form>
  );
}
