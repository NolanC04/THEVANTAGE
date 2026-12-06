"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

/** Release modules to a cohort and graduate it. Graduation opens every member's reading together. */
export function CohortControls({ cohortId, modules, released, graduated }: { cohortId: string; modules: { n: number; title: string }[]; released: number[]; graduated: boolean }) {
  const [rel, setRel] = useState(released);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ msg: string; retry: () => void } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<string | null>(graduated ? "Graduated. Every member's reading is open." : null);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setErr(null);
    try {
      await fn();
    } catch (e) {
      setErr({ msg: (e as Error).message, retry: () => run(fn) });
    } finally {
      setBusy(false);
    }
  }
  const release = (n: number) => run(async () => {
    await postJSON("/api/admin/cohorts/release", { cohort_id: cohortId, module_number: n });
    setRel((r) => [...r, n]);
  });
  const graduate = () => run(async () => {
    const r = await postJSON<{ members: number }>("/api/admin/cohorts/graduate", { cohort_id: cohortId, confirm: true });
    setDone(`Graduated. ${r.members} member${r.members === 1 ? "" : "s"}' readings are open.`);
  });

  return (
    <div>
      <div className="grid gap-2 mt-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(150px, 45%), 1fr))" }}>
        {modules.map((m) => {
          const on = rel.includes(m.n);
          return (
            <button key={m.n} type="button" disabled={on || busy || Boolean(done)} onClick={() => release(m.n)}
              className="text-left px-3 py-3 text-[13px] cursor-pointer disabled:cursor-default"
              style={{ border: `1px solid ${on ? "var(--color-gold)" : "var(--color-rule)"}`, background: on ? "rgba(200,164,93,.12)" : "transparent", color: on ? "var(--color-gold)" : "var(--color-text)", font: "inherit" }}>
              {String(m.n).padStart(2, "0")} · {m.title}<br />
              <span style={{ color: "var(--color-dim)" }}>{on ? "Released" : "Release"}</span>
            </button>
          );
        })}
      </div>
      {done ? (
        <p className="mt-8 text-[15px]" style={{ color: "var(--color-gold)" }}>{done}</p>
      ) : (
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 text-[15px]">
            <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
            Graduate this cohort and open every member&apos;s Almanac
          </label>
          <button type="button" className="btn-gold" disabled={!confirm || busy} onClick={graduate}>Graduate</button>
        </div>
      )}
      {err && (
        <p role="alert" className="error">
          {err.msg} <button type="button" className="underline bg-transparent border-0 p-0 cursor-pointer" style={{ color: "inherit", font: "inherit" }} onClick={err.retry}>Retry</button>
        </p>
      )}
    </div>
  );
}
