"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";
import { LIKERT_LABELS } from "@/lib/almanac/labels";
import type { Item } from "@/lib/almanac/instruments";

/**
 * The module's Almanac questions. Answers are kept quietly; nothing is scored back here.
 * The reading opens when the program is complete.
 */
export function AlmanacQuestions({ items, answered, draft, opensWhen }: { items: Item[]; answered: Record<string, number>; draft: boolean; opensWhen: string }) {
  const [vals, setVals] = useState(answered);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<{ id: string; msg: string; value: number } | null>(null);

  async function keep(id: string, value: number) {
    setBusy(id);
    setErr(null);
    try {
      await postJSON("/api/almanac/answer", { item_id: id, value });
      setVals((v) => ({ ...v, [id]: value }));
    } catch (e) {
      setErr({ id, msg: (e as Error).message, value });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <h2 className="eyebrow">For your Almanac</h2>
      <p className="body mt-5 mb-0 max-w-[40rem]">Answer how you usually are, not how you would like to be. Nothing is scored here. {opensWhen}</p>
      {draft && <p className="mt-3 mb-0 text-[13px]" style={{ color: "var(--color-gold)" }}>Draft questions · visible to you only until you approve this program&apos;s Almanac.</p>}
      <ol className="mt-10 p-0 list-none">
        {items.map((it) => {
          const cur = vals[it.id];
          const opts = it.kind === "likert" ? LIKERT_LABELS.map((l, k) => ({ label: l, v: k + 1 })) : it.options.map((o, k) => ({ label: o.text, v: k }));
          return (
            <li key={it.id} className="rule-top py-8">
              {it.kind === "scenario" && <p className="mt-0 mb-3 text-[13px]" style={{ color: "var(--color-dim)" }}>What would you actually do?</p>}
              <p className="title text-[clamp(22px,2.4vw,28px)] leading-[1.3] m-0">{it.text}</p>
              <div className={`mt-6 grid gap-2 ${it.kind === "likert" ? "sm:grid-cols-5" : ""}`} role="radiogroup" aria-label={it.text}>
                {opts.map((o) => {
                  const on = cur === o.v;
                  return (
                    <button
                      key={o.v}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={busy === it.id}
                      onClick={() => keep(it.id, o.v)}
                      className="text-left min-h-[48px] px-4 py-3 text-[15px] cursor-pointer"
                      style={{ background: on ? "var(--color-gold)" : "transparent", color: on ? "var(--color-ground)" : "var(--color-text)", border: `1px solid ${on ? "var(--color-gold)" : "var(--color-rule)"}`, font: "inherit" }}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
              {cur !== undefined && err?.id !== it.id && <p className="mt-3 mb-0 text-[13px]" style={{ color: "var(--color-dim)" }}>Kept for your Almanac</p>}
              {err?.id === it.id && (
                <p role="alert" className="error">
                  {err.msg}{" "}
                  <button type="button" className="underline bg-transparent border-0 p-0 cursor-pointer" style={{ color: "inherit", font: "inherit" }} onClick={() => keep(it.id, err.value)}>Retry</button>
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
