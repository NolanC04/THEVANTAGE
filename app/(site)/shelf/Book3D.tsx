"use client";

import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { COPY, TITLES } from "./copy";

/** 0 front, 1 back, 2 spine: each sheet holds all eight books; boxes are pixel crops [x, y, right, bottom]. */
const SHEETS: [string, number, number, number[][]][] = [
  ["fronts", 1448, 1086, [[3,2,358,538],[365,2,720,538],[727,2,1082,538],[1089,2,1444,538],[3,545,358,1081],[365,545,720,1081],[727,545,1082,1081],[1089,545,1444,1081]]],
  ["backs", 1448, 1086, [[4,2,358,537],[366,2,720,537],[728,2,1082,537],[1090,2,1444,537],[4,545,358,1080],[366,545,720,1080],[728,545,1082,1080],[1090,545,1444,1080]]],
  ["spines", 1536, 1024, [[1,1,222,1023],[222,1,433,1023],[433,1,627,1023],[627,1,820,1023],[820,1,995,1023],[995,1,1177,1023],[1177,1,1357,1023],[1357,1,1535,1023]]],
];

function crop(side: number, n: number): CSSProperties {
  const [name, W, H, boxes] = SHEETS[side];
  const [x, y, r, b] = boxes[n];
  const w = r - x, h = b - y;
  return {
    backgroundImage: `url(/images/shelf/${name}.webp)`,
    backgroundSize: `${(100 * W) / w}% ${(100 * H) / h}%`,
    backgroundPosition: `${(100 * x) / (W - w)}% ${(100 * y) / (H - h)}%`,
  };
}

/** A hardcover as a six-sided box. `angle` is its turn in degrees; drag sideways or use the arrow keys. */
export function Book3D({ n, angle, onTurn, mirrored = false }: { n: number; angle: number; onTurn: (delta: number) => void; mirrored?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);
  const sign = mirrored ? -1 : 1;
  const [, , , spines] = SHEETS[2];
  const [x, y, r, b] = spines[n];
  const [head, ...body] = COPY[n];
  const night = n >= 4;

  // Shrinks back-jacket text until it clears the artwork.
  useEffect(() => {
    const fit = () => {
      const el = root.current?.querySelector<HTMLElement>(".blurb");
      if (!el) return;
      const limit = el.parentElement!.clientHeight * (n >= 4 ? 0.88 : 0.485);
      let size = 4.15;
      el.style.fontSize = `${size}cqw`;
      while (el.offsetHeight > limit && size > 2.5) el.style.fontSize = `${(size -= 0.08)}cqw`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [n]);

  const down = (e: PointerEvent) => { last.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (last.current === null) return;
    onTurn((e.clientX - last.current) * 0.8 * sign);
    last.current = e.clientX;
  };
  const up = () => { last.current = null; };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    onTurn((e.key === "ArrowRight" ? 30 : -30) * sign);
  };

  return (
    <div
      ref={root}
      className="book3d"
      role="group"
      tabIndex={0}
      aria-label={`${TITLES[n]}. Drag sideways or use the arrow keys to turn it. ${head} ${body.join(" ")}`}
      style={{ "--depth": (b - y ? (r - x) / (b - y) : 0.2) } as CSSProperties}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
    >
      <div className="box" style={{ transform: `rotateX(-6deg) rotateY(${angle * sign}deg)` }} aria-hidden="true">
        <span className="side front" style={crop(0, n)} />
        <span className={night ? "side back night" : "side back"} style={crop(1, n)}>
          <span className={n === 3 ? "blurb iv" : "blurb"}><b>{head}</b>{body.map((t) => <span key={t}>{t}</span>)}</span>
        </span>
        <span className="side spine" style={crop(2, n)} />
        <span className="side edge" />
        <span className="side top" />
        <span className="side bottom" />
      </div>
    </div>
  );
}
