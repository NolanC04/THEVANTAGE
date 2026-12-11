"use client";
import { useState } from "react";

const LABEL = { library: "the Library", cohort: "the Cohort", cohort_founding: "founding Cohort seats" } as const;

/** Shown in place of a buy button while checkout isn't open yet. Loud failure: the error shows, with Retry. */
export function NotifyForm({ offer, email = "", compact = false }: { offer: keyof typeof LABEL; email?: string; compact?: boolean }) {
  const [value, setValue] = useState(email);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function send() {
    setState("busy");
    try {
      let r = await fetch("/api/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: value, offer }) });
      if (r.status >= 500) r = await fetch("/api/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: value, offer }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "That didn't send.");
      setState("done");
    } catch (e) {
      setMsg((e as Error).message);
      setState("error");
    }
  }
  if (state === "done") return <p className="title text-[22px] m-0" role="status">You&apos;re on the list. You&apos;ll hear the day {LABEL[offer]} opens.</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex flex-col gap-3" style={{ maxWidth: 480 }}>
      {!compact && <p className="m-0 text-[15px]" style={{ color: "var(--color-muted)" }}>Opening soon. Leave your email and you&apos;ll hear the day {LABEL[offer]} opens.</p>}
      <div className="flex flex-wrap gap-4 items-end">
        <div className="field flex-1 min-w-[220px]">
          <label htmlFor={`notify-${offer}`}>Email</label>
          <input id={`notify-${offer}`} type="email" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="you@example.com" />
        </div>
        <button className="btn-gold" type="submit" disabled={state === "busy"}>{state === "busy" ? "Sending…" : `Notify me about ${LABEL[offer]}`}</button>
      </div>
      {state === "error" && <p role="alert" className="m-0 text-[14px]" style={{ color: "#6B1E2A" }}>{msg} <button type="button" className="underline" onClick={send}>Retry</button></p>}
    </form>
  );
}
