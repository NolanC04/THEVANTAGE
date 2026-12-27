"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Work } from "./works";
import "./shelf.css";

/** A hardcover as a six-sided box. `angle` is its turn in degrees; drag sideways or use the arrow keys. */
export function Book3D({ work }: { work: Work }) {
  const [angle, setAngle] = useState(28);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);
  const art = (side: string): CSSProperties => ({ backgroundImage: `url(/images/shelf/${work.slug}-${side}.webp)`, backgroundSize: "100% 100%" });
  const onTurn = (d: number) => setAngle((a) => a + d);

  // Shrinks back-jacket text until it clears the artwork.
  useEffect(() => {
    const fit = () => {
      const el = root.current?.querySelector<HTMLElement>(".blurb");
      if (!el) return;
      const limit = el.parentElement!.clientHeight * (work.slug === "nocturnes-1" ? 0.88 : 0.485);
      let size = 4.15;
      el.style.fontSize = `${size}cqw`;
      while (el.offsetHeight > limit && size > 2.5) el.style.fontSize = `${(size -= 0.08)}cqw`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [work.slug]);

  const down = (e: PointerEvent) => { last.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (last.current === null) return;
    onTurn((e.clientX - last.current) * 0.8);
    last.current = e.clientX;
  };
  const up = () => { last.current = null; };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    onTurn(e.key === "ArrowRight" ? 30 : -30);
  };

  return (
    <>
      <div
        ref={root}
        className="book3d"
        role="group"
        tabIndex={0}
        aria-label={`${work.title}. Drag sideways or use the arrow keys to turn it.`}
        style={{ "--depth": work.slug === "nocturnes-1" ? 0.171 : 0.216 } as CSSProperties}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      >
        <div className="box" style={{ transform: `rotateX(-6deg) rotateY(${angle}deg)` }} aria-hidden="true">
          <span className="side front" style={art("front")} />
          <span className={work.slug === "nocturnes-1" ? "side back night" : "side back"} style={art("back")}>
            <span className="blurb"><b>{work.head}</b>{work.body.map((t) => <span key={t}>{t}</span>)}</span>
          </span>
          <span className="side spine" style={art("spine")} />
          <span className="side edge" />
          <span className="side top" />
          <span className="side bottom" />
        </div>
      </div>
      <div className="faces">
        {([["Front", 0], ["Spine", 90], ["Back", 180]] as const).map(([label, to]) => (
          // Turn the short way round to the chosen face.
          <button key={label} type="button" onClick={() => setAngle((a) => a + ((((to - a) % 360) + 540) % 360) - 180)}>{label}</button>
        ))}
      </div>
    </>
  );
}
