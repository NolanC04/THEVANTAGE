"use client";
import { useState } from "react";
import type { Booklet as BookletT, BookletCheck } from "@/lib/airman/program";

/** Where each non-graded check gets done. Nothing typed here is stored, so nothing here pretends to save. */
const WHERE: Record<Exclude<BookletCheck["kind"], "choice">, string> = {
  written: "In your own words, on paper. Then carry it into the Bridge.",
  oral: "Out loud, 60 seconds. In class, a partner listens.",
  sort: "Do it in the module's framework step.",
  artifact: "Build it in the Remix step.",
};
const LABEL: Record<BookletCheck["kind"], string> = { choice: "CHECK · MULTIPLE CHOICE", written: "CHECK · IN YOUR WORDS", oral: "CHECK · SAY IT BACK", sort: "CHECK · SORT IT", artifact: "CHECK · MAKE IT YOURS" };

function Check({ c, id }: { c: BookletCheck; id: string }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <aside className="card-activity" aria-labelledby={`${id}-q`} style={{ display: "grid", gap: 10, margin: "4px 0" }}>
      <span className="k">{LABEL[c.kind]}</span>
      <p id={`${id}-q`} style={{ margin: 0, fontWeight: 600 }}>{c.prompt}</p>
      {c.kind === "choice" && c.options ? (
        <>
          <div role="group" aria-labelledby={`${id}-q`} style={{ display: "grid", gap: 8 }}>
            {c.options.map((o, i) => (
              <button key={i} type="button" className="btn-ghost" aria-pressed={pick === i} onClick={() => setPick(i)} style={{ justifyContent: "flex-start", textAlign: "left", fontWeight: pick === i ? 600 : 500 }}>
                {o}
              </button>
            ))}
          </div>
          {pick !== null && (
            <p role="status" className="help" style={{ margin: 0 }}>
              {pick === c.answer ? "Right." : "Not quite. Read the chapter again."} {c.note ?? ""}
            </p>
          )}
        </>
      ) : (
        <p className="help" style={{ margin: 0 }}>{WHERE[c.kind as Exclude<BookletCheck["kind"], "choice">]}</p>
      )}
    </aside>
  );
}

export function Booklet({ code, title, booklet }: { code: string; title: string; booklet: BookletT }) {
  return (
    <section id="booklet" className="page" aria-labelledby="booklet-h" style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <span className="k">{code} · THE BOOKLET</span>
        <button type="button" className="btn-ghost" onClick={() => window.print()}>Print the booklet</button>
      </div>
      <h2 id="booklet-h" style={{ fontSize: 26, margin: 0 }}>{title}</h2>
      {booklet.objective && <p className="help" style={{ margin: 0 }}>{booklet.objective}</p>}
      {booklet.chapters.map((ch, i) => (
        <article key={i} style={{ display: "grid", gap: 12 }}>
          <span className="k">CHAPTER {i + 1}</span>
          <h3 style={{ fontSize: 20, margin: 0 }}>{ch.title}</h3>
          {ch.paragraphs.map((p, k) => <p key={k} style={{ margin: 0, lineHeight: 1.6 }}>{p}</p>)}
          {ch.list && <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{ch.list.map((l, k) => <li key={k}>{l}</li>)}</ul>}
          {ch.after?.map((p, k) => <p key={k} style={{ margin: 0, lineHeight: 1.6 }}>{p}</p>)}
          {ch.exercise && (
            <div className="card" style={{ display: "grid", gap: 8 }}>
              <strong>{ch.exercise.title}</strong>
              {ch.exercise.lead && <p style={{ margin: 0 }}>{ch.exercise.lead}</p>}
              <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{ch.exercise.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
              {ch.exercise.note && <p className="help" style={{ margin: 0 }}>{ch.exercise.note}</p>}
            </div>
          )}
          {ch.check && <Check c={ch.check} id={`bk-${i}`} />}
        </article>
      ))}
      {booklet.closing_law && (
        <div className="card" style={{ display: "grid", gap: 6 }}>
          <span className="k">CLOSING LAW</span>
          <p style={{ margin: 0, fontWeight: 600 }}>{booklet.closing_law}</p>
        </div>
      )}
      <details>
        <summary className="k">SOURCES</summary>
        <ul className="help" style={{ paddingLeft: 20 }}>{booklet.sources.map((s, k) => <li key={k}>{s}</li>)}</ul>
      </details>
    </section>
  );
}
