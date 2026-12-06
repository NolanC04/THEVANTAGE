"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

export function DomeEditor({ given, chosen }: { given: string[]; chosen: string[] }) {
  const [g, setG] = useState(given.join("\n"));
  const [c, setC] = useState(chosen.join("\n"));
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");
  const [err, setErr] = useState("");
  return (
    <div>
      <div className="grid md:grid-cols-2 gap-10 mt-8">
        {([
          ["Given · your circumstances", "dome-given", g, setG, "One per line", ["Where you live and what that asks of you", "Family, duty and who depends on you", "Time, money and health as they are now", "What happened that you didn't choose"]],
          ["Chosen · your vision", "dome-chosen", c, setC, "One per line", ["What you're building, in your own words", "Why it matters to you, and to whom", "Who you'll be in five years if it works", "What you're willing to give up for it"]],
        ] as const).map(([label, id, v, set, hint, asks]) => (
          <div key={id} className="field">
            <label htmlFor={id} className="sheet-label">{label}</label>
            <ul className="mt-3 mb-4 pl-5 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>{asks.map((a) => <li key={a}>{a}</li>)}</ul>
            <textarea id={id} rows={6} value={v} placeholder={hint} onChange={(e) => (set as (s: string) => void)(e.target.value)} style={{ fontFamily: "var(--font-display)", fontSize: 21 }} />
          </div>
        ))}
      </div>
      {state === "failed" && <p role="alert" className="error">Your Dome didn&apos;t save: {err}</p>}
      <button
        type="button"
        className="btn-ink mt-8"
        disabled={state === "busy"}
        onClick={async () => {
          setState("busy");
          try {
            await postJSON("/api/dome", { given: g, chosen: c });
            setState("saved");
          } catch (e) {
            setErr((e as Error).message);
            setState("failed");
          }
        }}
      >
        {state === "busy" ? "Saving…" : state === "failed" ? "Retry" : state === "saved" ? "Saved" : "Save my Dome"}
      </button>
    </div>
  );
}
