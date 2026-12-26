"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UnderDevelopment } from "./UnderDevelopment";
import type { CircuitCard } from "@/lib/content";

/** Each track carries the same four materials (Program Asset Pack, native flow). */
const MATERIALS = ["Lesson", "Practice rep", "Scenario", "Almanac entry"];
const SHOWN_OUTCOMES = 5;
const SHOWN_TRACKS = 8;

const hrefFor = (c: CircuitCard) => (c.state === "out" ? `/programs/${c.slug}` : `/programs/${c.slug}/preorder`);
const wrap = (i: number, n: number) => ((i % n) + n) % n;

/** AAPEX's first five outcomes in plain speech, in module order (the stored aims read as lesson-plan objectives). */
const AAPEX_PLAIN = [
  "Notice what's working in your life, not just what's wrong.",
  "Make decisions from your own values, not pressure, rank or habit.",
  "Know your real strengths and use them on purpose.",
  "Catch your automatic negative read of a setback and rebuild it so you can still move.",
  "Spot the distortions in your own thinking before they run what you feel and do.",
];

/**
 * The program circuit: narrative-journey covers on a revolving ring. Scroll, swipe, the arrows or the arrow keys turn it;
 * the card in front is selected and its title, description, outcomes and lineup show below.
 * Tapping a side card brings it to the front; tapping the front card opens its preorder paywall (or the narrative journey if it's out).
 */
export function ProgramCircuit({ cards }: { cards: CircuitCard[] }) {
  const n = cards.length;
  const [active, setActive] = useState(0);
  const [allTracks, setAllTracks] = useState(false);
  const wheelLock = useRef(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  const go = useCallback((d: number) => { setActive((a) => wrap(a + d, n)); setAllTracks(false); }, [n]);

  // Wheel and trackpad turn the circuit, one card per notch; page scroll resumes at the ends of a gesture.
  useEffect(() => {
    const el = stage.current;
    if (!el || n < 2) return;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 4) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock.current < 280) return;
      wheelLock.current = now;
      go(d > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [go, n]);

  if (!n) return null;
  const card = cards[active];
  const outcomes = card.tracks.map((t) => t.aim).filter((a): a is string => Boolean(a));
  const tracks = allTracks ? card.tracks : card.tracks.slice(0, SHOWN_TRACKS);

  return (
    <section aria-roledescription="carousel" aria-label="Programs" className="circuit">
      <div
        ref={stage}
        className="circuit-stage"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 48) { go(dx < 0 ? 1 : -1); drag.current = { x: e.clientX, moved: true }; }
        }}
        onPointerUp={() => { setTimeout(() => (drag.current = null), 0); }}
        onPointerCancel={() => { drag.current = null; }}
      >
        {cards.map((c, i) => {
          // Shortest way round the ring, so the circuit loops.
          let off = wrap(i - active, n);
          if (off > n / 2) off -= n;
          const abs = Math.abs(off);
          const visible = abs <= 3;
          const front = off === 0;
          return (
            <div
              key={c.slug}
              className="circuit-card"
              aria-hidden={!visible}
              style={{
                transform: `translateX(calc(-50% + ${off} * var(--circuit-step))) translateZ(${-abs * 140}px) rotateY(${off * -24}deg)`,
                zIndex: 50 - abs,
                opacity: visible ? 1 - abs * 0.22 : 0,
                pointerEvents: visible ? "auto" : "none",
              }}
            >
              {front ? (
                <Link href={hrefFor(c)} className="circuit-face no-underline" aria-label={`${c.word}: ${c.state === "out" ? "open the narrative journey" : "preorder"}`} onClick={(e) => drag.current?.moved && e.preventDefault()}>
                  <Face c={c} />
                </Link>
              ) : (
                <button type="button" className="circuit-face" tabIndex={visible ? 0 : -1} aria-label={`Show ${c.word}`} onClick={() => !drag.current?.moved && go(off)}>
                  <Face c={c} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-6 mt-8">
        <button type="button" className="btn-line" onClick={() => go(-1)} aria-label="Previous program">←</button>
        <p className="m-0 text-[13px] tracking-[.18em]" style={{ color: "var(--color-dim)" }} aria-live="polite">
          {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </p>
        <button type="button" className="btn-line" onClick={() => go(1)} aria-label="Next program">→</button>
      </div>

      <div className="sheet mt-14">
      <article className="wrap py-16 md:py-24 grid md:grid-cols-[1fr_1fr] gap-12 md:gap-20" aria-live="polite">
        <div>
          {card.state !== "out" && <div className="mb-5"><UnderDevelopment /></div>}
          <p className="sheet-label">{card.station ? `Station ${String(card.station).padStart(2, "0")} · ` : ""}{card.family ?? "Flagship"} · {card.state === "out" ? "Out now" : "Preorder"}</p>
          <div className="flex flex-wrap items-baseline justify-between gap-4 mt-4">
            <h2 className="title text-[clamp(48px,6vw,84px)] font-light m-0 leading-none">{card.word}</h2>
            {card.price && <span className="title text-[36px]">${card.price}</span>}
          </div>
          {card.slug === "aapex" && <p className="title text-[24px] mt-5 mb-0">Start here. Every other program is built on it.</p>}
          {card.tagline && <p className="title italic text-[22px] mt-5 mb-0" style={{ color: "var(--color-ink)" }}>{card.tagline}</p>}
          {card.thesis && <p className="body mt-6 mb-0">{/[.!?]$/.test(card.thesis) ? card.thesis : `${card.thesis}.`}</p>}
          {card.pain_line && <p className="body mt-4 mb-0 text-[16px]" >For you if: {card.pain_line}</p>}

          {outcomes.length > 0 && (
            <>
              <h3 className="sheet-label mt-12 mb-0">What you&apos;ll be able to do</h3>
              <ul className="mt-4 p-0 list-none grid gap-3">
                {(card.slug === "aapex" ? AAPEX_PLAIN : outcomes).slice(0, SHOWN_OUTCOMES).map((o, i) => (
                  <li key={`${card.slug}-${i}`} className="body text-[16px] pl-5 relative m-0"><span className="absolute left-0" style={{ color: "var(--color-ink)" }}>·</span>{o}</li>
                ))}
              </ul>
              {outcomes.length > SHOWN_OUTCOMES && <p className="mt-3 mb-0 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>And {outcomes.length - SHOWN_OUTCOMES} more, one per module.</p>}
            </>
          )}

          <Link href={hrefFor(card)} className={card.state === "out" ? "btn-ink-line mt-12" : "btn-ink mt-12"}>
            {card.state === "out" ? `Open ${card.word}` : `Preorder ${card.word}`}
          </Link>
        </div>

        <div>
          <h3 className="sheet-label m-0">The lineup · {card.tracks.length} module{card.tracks.length === 1 ? "" : "s"}</h3>
          <p className="mt-3 mb-0 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>Every module comes with: {MATERIALS.join(" · ")}.</p>
          <ol className="mt-6 p-0 list-none">
            {tracks.map((t) => (
              <li key={t.number} className="sheet-rule-faint py-4 flex gap-5 items-baseline">
                <span className="w-8 shrink-0" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink-muted)" }}>{String(t.number).padStart(2, "0")}</span>
                <span className="title text-[22px]">{t.title}</span>
              </li>
            ))}
          </ol>
          {card.tracks.length > SHOWN_TRACKS && (
            <button type="button" className="btn-ink-line mt-4" onClick={() => setAllTracks((v) => !v)}>
              {allTracks ? "Show fewer" : `Show all ${card.tracks.length}`}
            </button>
          )}
        </div>
      </article>
      </div>
    </section>
  );
}

function Face({ c }: { c: CircuitCard }) {
  return (
    <>
      <span className="circuit-art">
        {c.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.cover_url} alt={c.cover_alt ?? ""} draggable={false} loading="lazy" />
        ) : (
          <span className="title text-[40px]" style={{ color: "var(--color-gold)" }}>{c.word.slice(0, 1)}</span>
        )}
      </span>
      {c.state !== "out" && <UnderDevelopment />}
      <span className="circuit-label">
        <span className="grid gap-1.5">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: ".14em", color: "var(--color-kraft)" }}>{c.station ? `STATION ${String(c.station).padStart(2, "0")}` : "FLAGSHIP"}</span>
          <span className="title text-[26px] leading-none">{c.word}{c.price && <span className="text-[18px] ml-3">${c.price}</span>}</span>
        </span>
        <span className="text-[11px] tracking-[.2em] uppercase" style={{ color: c.state === "out" ? "var(--color-gold)" : "var(--color-dim)" }}>
          {c.state === "out" ? "Out now" : "Preorder"}
        </span>
      </span>
    </>
  );
}
