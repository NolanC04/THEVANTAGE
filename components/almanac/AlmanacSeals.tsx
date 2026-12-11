"use client";
import Link from "next/link";
import { useState } from "react";

export interface SealEntry { module_number: number; question: string; answer: string; gene_reply: string; sealed_at: string }
export interface SealProgram {
  slug: string;
  word: string;
  family: string | null;
  state: "out" | "preorder";
  modules: { number: number; title: string; open: boolean }[];
  entries: SealEntry[];
}

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const pad = (n: number) => String(n).padStart(2, "0");

/** A wax seal: the program's letter inside a scalloped rim, with a brass arc for the share of modules sealed. */
function Seal({ word, done, total, on }: { word: string; done: number; total: number; on: boolean }) {
  const full = total > 0 && done === total;
  const started = done > 0;
  const r = 44;
  const c = 2 * Math.PI * r;
  const rim = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `${60 + Math.cos(a) * 54},${60 + Math.sin(a) * 54}`;
  });
  return (
    <svg viewBox="0 0 120 120" width="100%" aria-hidden="true">
      {rim.map((p, i) => {
        const [x, y] = p.split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r="7" fill={full ? "#6B1E2A" : started ? "#8C3A44" : "#D9D1BE"} />;
      })}
      <circle cx="60" cy="60" r="52" fill={full ? "#6B1E2A" : started ? "#8C3A44" : "#E4DCC8"} />
      <circle cx="60" cy="60" r={r} fill="none" stroke={full || started ? "rgba(242,238,227,.25)" : "#CFC7B3"} strokeWidth="4" />
      {started && (
        <circle cx="60" cy="60" r={r} fill="none" stroke="#C8A97E" strokeWidth="4" strokeDasharray={`${(done / Math.max(total, 1)) * c} ${c}`} transform="rotate(-90 60 60)" strokeLinecap="round" />
      )}
      <circle cx="60" cy="60" r="34" fill="none" stroke={started ? "rgba(242,238,227,.5)" : "#B9AF98"} strokeWidth="1" />
      <text x="60" y="71" textAnchor="middle" fontFamily="EB Garamond, Georgia, serif" fontSize="34" fill={started ? "#F2EEE3" : "#8A8270"}>{word.charAt(0)}</text>
      {on && <circle cx="60" cy="60" r="58" fill="none" stroke="#1F2A3A" strokeWidth="2" />}
    </svg>
  );
}

/** The Almanac as a wall of seals: every program, its modules as sealed progress, and the reading behind what you wrote. */
export function AlmanacSeals({ programs }: { programs: SealProgram[] }) {
  const [sel, setSel] = useState<string | null>(programs.find((p) => p.entries.length)?.slug ?? null);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const p = programs.find((x) => x.slug === sel) ?? null;
  const toggle = (k: string) => setShown((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <div className="mt-10 grid gap-8">
      <ul className="grid gap-x-4 gap-y-6 m-0 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))" }} aria-label="Program seals">
        {programs.map((x) => {
          const done = new Set(x.entries.map((e) => e.module_number)).size;
          const on = x.slug === sel;
          return (
            <li key={x.slug} className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setSel(on ? null : x.slug)}
                aria-pressed={on}
                aria-label={`${x.word}: ${done} of ${x.modules.length} modules sealed`}
                className="w-[96px] bg-transparent border-0 p-0 cursor-pointer"
              >
                <Seal word={x.word} done={done} total={x.modules.length} on={on} />
              </button>
              <span className="label text-[15px] text-center leading-tight">{x.word}</span>
              <span className="mono text-[11px]" style={{ color: "#55534D" }}>{done}/{x.modules.length}{x.state === "preorder" ? " · SOON" : ""}</span>
              <details className="w-full text-center">
                <summary className="mono text-[11px] tracking-[.08em] cursor-pointer min-h-[32px] inline-flex items-center" style={{ color: "#1F2A3A" }}>MODULES ▾</summary>
                <ol className="m-0 mt-1 p-2 list-none text-left text-[14px]" style={{ background: "#F7F4EC", border: "1px solid #CFC7B3" }}>
                  {x.modules.map((m) => {
                    const sealed = x.entries.some((e) => e.module_number === m.number);
                    return (
                      <li key={m.number} className="flex gap-2 py-1" style={{ color: sealed ? "#1F2A3A" : "#6B6A64" }}>
                        <span aria-hidden="true" style={{ color: sealed ? "#6B1E2A" : "#B9AF98" }}>{sealed ? "●" : "○"}</span>
                        <span className="mono text-[11px] pt-[3px]">{pad(m.number)}</span>
                        <span className="leading-snug">{m.title}<span className="sr-only">{sealed ? ", sealed" : ", not yet"}</span></span>
                      </li>
                    );
                  })}
                </ol>
              </details>
            </li>
          );
        })}
      </ul>

      {p && (
        <section aria-live="polite" aria-label={`${p.word} reading`} style={{ background: "#C8A97E", border: "1.5px solid #1F2A3A" }} className="p-3 md:p-6">
          <div className="grid lg:grid-cols-[1fr_1.4fr]" style={{ background: "#F7F4EC", border: "1px solid #1F2A3A" }}>
            <div className="p-6 md:p-8 lg:border-r" style={{ borderColor: "#1F2A3A" }}>
              <p className="mono text-[12px] tracking-[.12em] m-0" style={{ color: "#3A3A38" }}>{(p.family ?? "THE KEYSTONE").toUpperCase()} · SEAL</p>
              <h3 className="m-0 mt-2 font-medium text-[40px] leading-none">{p.word}</h3>
              {(() => {
                const done = new Set(p.entries.map((e) => e.module_number)).size;
                const written = p.entries.reduce((n, e) => n + words(e.answer), 0);
                const finished = p.modules.length > 0 && done === p.modules.length;
                return (
                  <>
                    <dl className="grid grid-cols-2 gap-px mt-6 m-0" style={{ background: "#CFC7B3", border: "1px solid #CFC7B3" }}>
                      {[["Sealed", `${done} of ${p.modules.length}`], ["Words written", String(written)], ["Readings", String(p.entries.length)], ["First seal", p.entries.length ? new Date([...p.entries].sort((a, b) => a.sealed_at.localeCompare(b.sealed_at))[0].sealed_at).toLocaleDateString() : "—"]].map(([k, v]) => (
                        <div key={k} className="p-3" style={{ background: "#F7F4EC" }}>
                          <dt className="mono text-[11px] tracking-[.1em]" style={{ color: "#55534D" }}>{k.toUpperCase()}</dt>
                          <dd className="m-0 text-[22px]">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-6 mb-0 text-[16px] leading-relaxed" style={{ color: "#3A3A38" }}>
                      {finished
                        ? `Every ${p.word} module is sealed. Your full program reading is being prepared from these entries.`
                        : p.entries.length
                          ? `Your full ${p.word} reading opens when every module is sealed. Until then, each sealed module shows what GENE read in your reasoning.`
                          : p.state === "preorder"
                            ? `${p.word} isn't out yet. Its seal fills as you write once it opens.`
                            : `Nothing sealed in ${p.word} yet. Write your first entry and it appears here.`}
                    </p>
                    {!p.entries.length && p.state === "out" && <Link href={`/programs/${p.slug}/1`} className="btn-gold mt-6">Open module 01</Link>}
                    {!p.entries.length && p.state === "preorder" && <Link href={`/programs/${p.slug}/preorder`} className="btn-line mt-6">See the preorder</Link>}
                  </>
                );
              })()}
            </div>
            <div className="p-6 md:p-8">
              <p className="label text-[22px] m-0">Findings on your reasoning</p>
              {p.entries.length === 0 ? (
                <p className="mt-4 mb-0 text-[17px]" style={{ color: "#55534D" }}>No readings yet.</p>
              ) : (
                <ol className="m-0 mt-4 p-0 list-none">
                  {[...p.entries].sort((a, b) => a.module_number - b.module_number).map((e) => {
                    const k = `${p.slug}-${e.module_number}`;
                    const m = p.modules.find((x) => x.number === e.module_number);
                    const open = shown.has(k);
                    return (
                      <li key={k} className="py-5" style={{ borderTop: "1px solid #CFC7B3" }}>
                        <p className="mono text-[11px] tracking-[.1em] m-0" style={{ color: "#55534D" }}>{pad(e.module_number)} · {(m?.title ?? "").toUpperCase()} · SEALED {new Date(e.sealed_at).toLocaleDateString()}</p>
                        <p className="mt-2 mb-0 text-[18px] leading-relaxed pl-4" style={{ borderLeft: "2px solid #6B1E2A" }}>{e.gene_reply}</p>
                        <p className="mt-2 mb-0 mono text-[11px]" style={{ color: "#55534D" }}>EVIDENCE · {words(e.answer)} WORDS IN YOUR ANSWER</p>
                        <button type="button" onClick={() => toggle(k)} aria-expanded={open} className="mt-3 bg-transparent border-0 p-0 cursor-pointer underline text-[15px] min-h-[32px]" style={{ color: "#1F2A3A" }}>
                          {open ? "Hide what I wrote" : "Show what I wrote"}
                        </button>
                        {open && (
                          <div className="mt-3 p-4" style={{ background: "#ECE5D4", border: "1px solid #CFC7B3" }}>
                            <p className="m-0 text-[16px] italic">{e.question}</p>
                            <p className="mt-2 mb-0 text-[16px] whitespace-pre-wrap">{e.answer}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>
        </section>
      )}
      <p className="m-0 text-[14px]" style={{ color: "#55534D" }}>Private to you. What you wrote stays folded until you open it. No points, streaks or scores: a seal fills as you do the work.</p>
    </div>
  );
}
