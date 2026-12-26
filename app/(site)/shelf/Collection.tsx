"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { COPY, TITLES } from "./copy";
import { NocturnesPlan } from "./NocturnesPlan";
import { NOCTURNES, WORKS } from "./works";

type View = "journey" | "fronts" | "spines" | "backs" | "binding" | "plan";

const TABS: [View, string][] = [
  ["journey", "The four books"], ["fronts", "Fronts"], ["spines", "Spines"],
  ["backs", "Backs"], ["binding", "Full binding"], ["plan", "Nocturnes plan"],
];
const STEPS = ["I · Foundations", "II · Principles", "III · Possibilities", "IV · Wealth as a way of life"];

/** 0 front, 1 back, 2 spine: each sheet holds all eight books; boxes are pixel crops [x, y, right, bottom]. */
const SHEETS: [number, number, number[][]][] = [
  [1448, 1086, [[3,2,358,538],[365,2,720,538],[727,2,1082,538],[1089,2,1444,538],[3,545,358,1081],[365,545,720,1081],[727,545,1082,1081],[1089,545,1444,1081]]],
  [1448, 1086, [[4,2,358,537],[366,2,720,537],[728,2,1082,537],[1090,2,1444,537],[4,545,358,1080],[366,545,720,1080],[728,545,1082,1080],[1090,545,1444,1080]]],
  [1536, 1024, [[1,1,222,1023],[222,1,433,1023],[433,1,627,1023],[627,1,820,1023],[820,1,995,1023],[995,1,1177,1023],[1177,1,1357,1023],[1357,1,1535,1023]]],
];

function Face({ side, n }: { side: 0 | 1 | 2; n: number }) {
  const [W, H, boxes] = SHEETS[side];
  const [x, y, r, b] = boxes[n];
  const w = r - x, h = b - y;
  const [head, hook, about] = COPY[n];
  return (
    <span
      className={`face f${side}`}
      role="img"
      aria-label={`${side === 1 ? `${head} ${hook} ${about} ` : ""}${TITLES[n]} ${["front", "back", "spine"][side]}`}
      style={{
        aspectRatio: `${w}/${h}`,
        backgroundSize: `${(100 * W) / w}% ${(100 * H) / h}%`,
        backgroundPosition: `${(100 * x) / (W - w)}% ${(100 * y) / (H - h)}%`,
      }}
    >
      {side === 1 && (
        <span className={n === 3 ? "blurb iv" : "blurb"} aria-hidden="true">
          <b>{head}</b><span>{hook}</span><span>{about}</span>
        </span>
      )}
    </span>
  );
}

/** Shrinks back-jacket text until it clears the artwork. */
function fitJackets(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".blurb").forEach((el) => {
    const limit = el.parentElement!.clientHeight * 0.485;
    let size = 4.15;
    el.style.fontSize = `${size}cqw`;
    while (el.offsetHeight > limit && size > 2.5) el.style.fontSize = `${(size -= 0.08)}cqw`;
  });
}

export function Collection() {
  const [view, setView] = useState<View>("journey");
  const [index, setIndex] = useState(0);
  const [turned, setTurned] = useState<boolean[]>([false, false, false, false]);
  const root = useRef<HTMLDivElement>(null);

  const open = useCallback((n: number) => { setIndex((n + 8) % 8); setView("binding"); }, []);

  useLayoutEffect(() => {
    const el = root.current!;
    fitJackets(el);
    const onResize = () => fitJackets(el);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [view, index, turned]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, select, textarea")) return;
      if (e.key === "Escape") setView("journey");
      if (e.key === "ArrowRight") open(index + 1);
      if (e.key === "ArrowLeft") open(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, open]);

  const card = (side: 0 | 1 | 2) => TITLES.map((title, i) => (
    <button key={title} type="button" aria-label={title} onClick={() => { open(i); window.scrollTo(0, 0); }}>
      <Face side={side} n={i} />{side !== 2 && title}
    </button>
  ));
  const nocturnes = (
    <p>
      <span className="status">{NOCTURNES.status} · ${NOCTURNES.price}</span><br />
      <Link href={NOCTURNES.href}>Nocturnes formats →</Link>
    </p>
  );

  return (
    <div className="vshelf" ref={root}>
      <div className="masthead">
        <small>IMPRINT &nbsp; / &nbsp; NOLAN LANGFORD</small>
        <h1>The Vantage by Langford</h1>
      </div>
      <nav id="tabs" aria-label="Shelf views">
        {TABS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{label}</button>
        ))}
      </nav>
      <div className="stage">
        {view === "journey" && (
          <div className="journey">
            <div className="steps">{STEPS.map((s, i) => <a key={s} href={`#part${i}`}>{s}</a>)}</div>
            {STEPS.map((step, i) => (
              <article key={step} id={`part${i}`}>
                <button type="button" className="leaf" aria-label={`Turn ${TITLES[i]}`} onClick={() => setTurned((t) => t.map((v, j) => (j === i ? !v : v)))}>
                  <Face side={turned[i] ? 1 : 0} n={i} />
                </button>
                <div>
                  <small>{step.toUpperCase()}</small>
                  <h2>{TITLES[i]}</h2>
                  <h3>{COPY[i][0]}</h3>
                  <p>{COPY[i][1]}</p>
                  <p>{COPY[i][2]}</p>
                  <p className="status">{WORKS[i].status}{WORKS[i].price ? ` · $${WORKS[i].price}` : ""}</p>
                  <button type="button" className="action" onClick={() => { open(i); window.scrollTo(0, 0); }}>View full binding →</button>
                </div>
              </article>
            ))}
          </div>
        )}
        {view === "fronts" && (
          <>
            <div className="row">{card(0).slice(0, 4)}</div>
            <div className="row">{card(0).slice(4)}</div>
            <p>Select a book to view its binding.</p>
          </>
        )}
        {view === "spines" && <><div className="rack">{card(2)}</div><p>Select a book to view its binding.</p></>}
        {view === "backs" && <><div className="backs">{card(1)}</div><p>Select a book to view its binding.</p></>}
        {view === "binding" && (
          <>
            <button type="button" aria-label="Previous" onClick={() => open(index - 1)}>←</button>
            <select className="pick" aria-label="Book" value={index} onChange={(e) => open(Number(e.target.value))}>
              {TITLES.map((s, i) => <option key={s} value={i}>{s}</option>)}
            </select>
            <button type="button" aria-label="Next" onClick={() => open(index + 1)}>→</button>
            <div className="wrap"><Face side={1} n={index} /><Face side={2} n={index} /><Face side={0} n={index} /></div>
            <p>Back &nbsp; · &nbsp; Spine &nbsp; · &nbsp; Front</p>
            <div className="read">
              <h2>{COPY[index][0]}</h2><p>{COPY[index][1]}</p><p>{COPY[index][2]}</p>
              {index >= 4 && nocturnes}
            </div>
          </>
        )}
        {view === "plan" && <><NocturnesPlan />{nocturnes}</>}
      </div>
    </div>
  );
}
