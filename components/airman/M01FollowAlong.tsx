"use client";
import deck from "@/content/aapex/m01-follow-along.json";
import type { Booklet as BookletContent } from "@/lib/airman/program";
import { Booklet } from "./Booklet";

/** A learner-facing reading of the Dec 9 M01 deck; only the teaching faces, never speaker notes or answer keys. */
export function M01FollowAlong({ part }: { part: 1 | 2 }) {
  const slides = part === 1 ? deck.slides.slice(0, 5) : deck.slides.slice(5);
  return <div style={{ display: "grid", gap: 12 }}>
    <h2 style={{ margin: 0, fontSize: 22 }}>Follow the lesson — part {part} of 2</h2>
    {slides.map(s => <article className="card" key={s.slide} style={{ display: "grid", gap: 8, overflowWrap: "anywhere" }}>
      <span className="k">PowerPoint slide {s.slide}</span>
      <h3 style={{ margin: 0, fontSize: 22 }}>{s.title}</h3>
      <p style={{ margin: 0, lineHeight: 1.55 }}>{s.body}</p>
      {"cite" in s && s.cite && <p className="help" style={{ margin: 0 }}>{s.cite}</p>}
    </article>)}
  </div>;
}

/** Keep references and practice in one place; the module player still owns assessment and saving. */
export function M01Resources({ ready, frameworkReady, goToFramework, goToBridge, booklet }: {
  ready: boolean; frameworkReady: boolean; goToFramework: () => void; goToBridge: () => void; booklet?: BookletContent;
}) {
  return <section id="resources" aria-labelledby="m01-resources" style={{ display: "grid", gap: 12, marginTop: 12 }}>
    <h2 id="m01-resources" style={{ margin: 0, fontSize: 24 }}>Module resources</h2>
    {!ready && <p className="help" style={{ margin: 0 }}>Make your first decision above before opening the learning materials.</p>}
    <article className="card" style={{ display: "grid", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 20 }}>Frameworks</h3>
      <strong>The Attention Ledger</strong>
      <p style={{ margin: 0 }}>Sort six moments from the last 24 hours by what you noticed first: a problem or something of value.</p>
      <button type="button" className="btn-ghost" disabled={!ready || !frameworkReady} onClick={goToFramework}>Open interactive Attention Ledger</button>
      {!frameworkReady && <p className="help" style={{ margin: 0 }}>The interactive activity is awaiting its reviewed content update.</p>}
    </article>
    <article className="card" style={{ display: "grid", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 20 }}>Practices</h3>
      <strong>{deck.audit.title}</strong>
      {ready && <>
        <p style={{ margin: 0 }}>{deck.audit.lead}</p>
        <ol style={{ margin: 0, paddingLeft: 22 }}>{deck.audit.steps.map(s => <li key={s}>{s}</li>)}</ol>
        <button className="btn-ghost" type="button" onClick={goToBridge}>Go to your private reflection</button>
        <h4 style={{ margin: 0 }}>Between sessions</h4>
        {deck.between.map(([title,body]) => <p key={title} style={{ margin: 0 }}><strong>{title}.</strong> {body.replace(" No streak to keep.","")}</p>)}
      </>}
    </article>
    <article className="card" style={{ display: "grid", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 20 }}>Materials</h3>
      <p style={{ margin: 0 }}>Lesson slides, the Gratitude booklet and the 24-hour audit above. Bring a pen or use your private reflection.</p>
      {ready && booklet ? <details><summary style={{ cursor: "pointer", minHeight: 44 }}>Read or print the full booklet</summary><Booklet code="M01" title="Gratitude" booklet={booklet}/></details> : !booklet ? <p className="help">The reviewed booklet is awaiting import.</p> : null}
    </article>
    <article className="card" style={{ display: "grid", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 20 }}>Articles and further reading</h3>
      {ready && booklet ? <ul style={{ margin: 0, paddingLeft: 22, overflowWrap: "anywhere" }}>{booklet.sources.map(s => <li key={s} style={{ marginBottom: 8 }}>{s} <a href={"https://scholar.google.com/scholar?q="+encodeURIComponent(s)} target="_blank" rel="noreferrer">Find reading</a></li>)}</ul> : <p className="help" style={{ margin: 0 }}>The research references accompany the lesson booklet.</p>}
    </article>
  </section>;
}
