"use client";
import "./reading.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Reading } from "@/lib/almanac/score";

type Props = {
  reading: Reading;
  title: string; // "AAPEX", or "Across your programs"
  words: Record<string, string>; // program slug → word
  cover: { url: string; alt: string } | null;
  date: string;
};

const TRAITS = ["Curiosity", "Discipline", "Outwardness", "Warmth", "Steadiness"] as const;
const TENDENCY_NOTES: Record<string, [string, string]> = {
  "Strategic edge": ["Reads the room and plans three moves out.", "Steering people rather than asking them."],
  "Self-regard": ["Confidence that steadies a team.", "Discounting advice from people junior to you."],
  "Coolness under pressure": ["Calm when others aren't.", "Seeming detached when someone needs warmth."],
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function Wheel({ k, angle, name }: { k: number; angle: number; name: string }) {
  const P = (r: number, a: number) => [110 + r * Math.cos((a * Math.PI) / 180), 90 + r * Math.sin((a * Math.PI) / 180)];
  const arc = (r: number, a0: number, a1: number) => {
    const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1);
    return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const mk = P(62, angle);
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      {["Spring", "Summer", "Autumn", "Winter"].map((n, i) => {
        const a0 = -90 + i * 90, [x, y] = P(82, a0 + 45), on = i === k;
        return (
          <g key={n}>
            <path className="rd-draw" pathLength={1} d={arc(62, a0 + 3, a0 + 87)} fill="none" stroke="var(--rd-a)" strokeWidth={on ? 6 : 1.5} opacity={on ? 1 : 0.4} />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="currentColor" opacity={on ? 1 : 0.6}>{n}</text>
          </g>
        );
      })}
      <circle className="rd-fade" style={{ "--d": "2.2s" } as CSSProperties} cx={mk[0]} cy={mk[1]} r="7" fill="var(--rd-c)" stroke="var(--rd-a)" strokeWidth="2.5" />
      <text x="110" y="96" textAnchor="middle" fontFamily="var(--font-display)" fontSize="21" fill="var(--rd-a)">{cap(name)}</text>
    </svg>
  );
}

function Tide({ steadiness }: { steadiness: number }) {
  const rnd = seeded(11);
  const amp = 8 + (100 - steadiness) * 0.32;
  const pts = Array.from({ length: 41 }, (_, d) => 58 + amp * Math.sin(d / 3.2) + amp * 0.35 * (rnd() - 0.5));
  const X = (d: number) => (d / 40) * 300, Y = (v: number) => 110 - v;
  let dl = `M0 ${Y(pts[0])}`;
  pts.forEach((v, d) => {
    if (d) dl += `C${X(d - 1) + 3.75} ${Y(pts[d - 1])} ${X(d) - 3.75} ${Y(v)} ${X(d)} ${Y(v)}`;
  });
  return (
    <svg viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${dl}L300 110L0 110Z`} fill="var(--rd-a)" fillOpacity=".12" className="rd-fade" style={{ "--d": "1.6s" } as CSSProperties} />
      <path className="rd-draw" pathLength={1} d={dl} fill="none" stroke="var(--rd-a)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Stars({ names }: { names: string[] }) {
  const rnd = seeded(23);
  const pos: [number, number, number][] = [[40, 160, 1], [100, 72, 0.8], [168, 122, 0.7], [226, 42, 0.6], [264, 150, 0.55]];
  const dust = Array.from({ length: 46 }, () => [rnd() * 300, rnd() * 210, 0.4 + rnd() * 0.9, 0.15 + rnd() * 0.35]);
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true">
      {dust.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill="var(--rd-a)" opacity={o} />)}
      <path className="rd-draw" pathLength={1} d={`M${pos.map((p) => `${p[0]} ${p[1]}`).join("L")}M168 122L264 150`} fill="none" stroke="var(--rd-a)" strokeWidth="1" opacity=".5" />
      {pos.slice(0, names.length).map(([x, y, b], i) => (
        <g key={i} className="rd-fade" style={{ "--d": `${1 + i * 0.25}s` } as CSSProperties}>
          <circle cx={x} cy={y} r={4 + b * 6} fill="var(--rd-a)" fillOpacity=".15" />
          <circle cx={x} cy={y} r={2 + b * 3} fill="var(--rd-a)" />
          <text x={x} y={y + (y > 100 ? -16 : 24)} textAnchor="middle" fontSize="13" fill="var(--rd-a)" paintOrder="stroke" stroke="var(--rd-c)" strokeWidth="4">{names[i]}</text>
        </g>
      ))}
    </svg>
  );
}

function Compass({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true">
      <circle cx="100" cy="80" r="64" fill="none" stroke="var(--rd-a)" strokeWidth="1.2" className="rd-draw" pathLength={1} />
      {Array.from({ length: 36 }, (_, k) => {
        const a = (k * 10 * Math.PI) / 180, r1 = k % 9 ? 58 : 52;
        return <line key={k} x1={100 + 64 * Math.sin(a)} y1={80 - 64 * Math.cos(a)} x2={100 + r1 * Math.sin(a)} y2={80 - r1 * Math.cos(a)} stroke="var(--rd-a)" opacity=".6" />;
      })}
      {["N", "E", "S", "W"].map((t, k) => (
        <text key={t} x={100 + 44 * Math.sin((k * Math.PI) / 2)} y={84 - 44 * Math.cos((k * Math.PI) / 2)} textAnchor="middle" fontSize="12" fill="currentColor" opacity=".7">{t}</text>
      ))}
      <g style={{ transformOrigin: "100px 80px", transform: `rotate(${on ? 38 : -120}deg)`, transition: on ? "transform 2.4s cubic-bezier(.2,1.4,.4,1) .5s" : "none" }}>
        <path d="M100 26L106 80L100 88L94 80Z" fill="var(--rd-a)" />
        <path d="M100 134L106 80L94 80Z" fill="currentColor" opacity=".35" />
      </g>
      <circle cx="100" cy="80" r="3" fill="var(--rd-c)" stroke="var(--rd-a)" />
    </svg>
  );
}

const Range = ({ label, v, d, wide }: { label: ReactNode; v: number; d: number; wide?: boolean }) => (
  <div className="rd-rng" style={wide ? { gridTemplateColumns: "1fr 1fr" } : undefined}>
    <span>{label}</span>
    <div className="rd-trk"><i style={{ "--v": `${v}%`, "--d": `${d}s` } as CSSProperties} /></div>
  </div>
);

export function ReadingStory({ reading: r, title, words, cover, date }: Props) {
  const joint = r.scope === "joint";
  const word = (slug: string) => words[slug] ?? slug;
  const traitsKnown = TRAITS.filter((t) => r.traits[t].score !== null);
  const tend = Object.entries(r.tendencies).filter(([, v]) => v.score !== null);
  const missing: string[] = [];
  if (!r.season) missing.push("Seasons");
  if (!r.tides) missing.push("Tides");
  if (!r.strengths.length) missing.push("Stars");
  if (!r.bearings) missing.push("Bearings");

  const cards: { c: string; a: string; paper?: boolean; body: (on: boolean) => ReactNode }[] = [];
  cards.push({
    c: "#0D0B08", a: "#C8A45D",
    body: () => (
      <>
        {cover && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="rd-cover" src={cover.url} alt={cover.alt} />
            <div className="rd-scrim" />
          </>
        )}
        <p className="rd-k" style={{ position: "relative" }}>Prepared {date}</p>
        <h1 className="rd-h xl" style={{ position: "relative" }}>{joint ? "Your Almanac, across everything." : "Your Almanac is ready."}</h1>
        <p className="rd-p" style={{ position: "relative" }}>
          {joint
            ? `Every answer from ${r.programs.map(word).join(", ")}, read as one. Each program you finish adds to it.`
            : `Written quietly while you worked through ${title}. This is what your answers say, read together.`}
        </p>
        <div className="rd-stats">
          <div className="rd-stat"><b>{r.answered}</b><span>answers read</span></div>
          <div className="rd-stat"><b>{r.programs.length}</b><span>program{r.programs.length === 1 ? "" : "s"}</span></div>
        </div>
      </>
    ),
  });
  if (r.season)
    cards.push({
      c: "#0B2E1F", a: "#C8A45D",
      body: () => (
        <>
          <p className="rd-k">Seasons · your temperament</p>
          <h2 className="rd-h">You read as {r.season!.name}.</h2>
          <p className="rd-p">{r.season!.line}</p>
          <div className="rd-fig" style={{ minHeight: 170 }}><Wheel k={r.season!.key} angle={r.season!.angle} name={r.season!.name} /></div>
          <div style={{ display: "grid", gap: 9 }}>
            {traitsKnown.map((t, i) => <Range key={t} label={t} v={r.traits[t].score!} d={0.5 + i * 0.15} />)}
          </div>
          <div className="rd-ends"><span>lower</span><span>higher</span></div>
        </>
      ),
    });
  if (r.tides)
    cards.push({
      c: "#10202A", a: "#9FC3CF",
      body: () => (
        <>
          <p className="rd-k">Tides · what drains you and what refills you</p>
          <h2 className="rd-h">{r.traits.Steadiness.score! >= 65 ? "You recover fast once you have refilled." : r.traits.Steadiness.score! >= 40 ? "Your energy swings, then settles." : "Your tides run high. Refilling matters more for you than most."}</h2>
          <div className="rd-fig"><Tide steadiness={r.traits.Steadiness.score!} /></div>
          <div className="rd-two rd-fade">
            <div><h3>Refills you</h3><ul>{r.tides!.refill.map(([n, w]) => <li key={n}>{n}<small>{w}</small></li>)}</ul></div>
            <div><h3>Drains you</h3><ul>{r.tides!.drain.map(([n, w]) => <li key={n}>{n}<small>{w}</small></li>)}</ul></div>
          </div>
        </>
      ),
    });
  if (r.strengths.length)
    cards.push({
      c: "#12110F", a: "#EDE5D3",
      body: () => (
        <>
          <p className="rd-k">Stars · your strengths</p>
          <h2 className="rd-h">Your five brightest.</h2>
          <div className="rd-fig" style={{ minHeight: 180 }}><Stars names={r.strengths.map((s) => s.name)} /></div>
          <div className="rd-rows rd-fade" style={{ "--d": "2s" } as CSSProperties}>
            {r.strengths.slice(0, 3).map((s) => (
              <div key={s.name}><b>{s.name}</b><small>{s.evidence ? `${cap(s.evidence)}.` : `Follows from your ${s.trait.toLowerCase()}.`}</small></div>
            ))}
          </div>
        </>
      ),
    });
  if (tend.length)
    cards.push({
      c: "#1A1412", a: "#D9A08F",
      body: () => (
        <>
          <p className="rd-k">Private · never shared</p>
          <h2 className="rd-h">Tendencies to watch.</h2>
          <p className="rd-s">Where you sit on each range. These are tendencies, not labels.</p>
          <div className="rd-rows">
            {tend.map(([n, v], i) => (
              <div key={n}>
                <Range wide label={<b>{n}</b>} v={v.score!} d={0.5 + i * 0.2} />
                <small>At its best: {TENDENCY_NOTES[n][0]}</small>
                <small>Watch for: {TENDENCY_NOTES[n][1]}</small>
              </div>
            ))}
          </div>
        </>
      ),
    });
  if (r.bearings)
    cards.push({
      c: "#221C12", a: "#D9BC7A",
      body: (on) => (
        <>
          <p className="rd-k">Bearings · where you would likely thrive</p>
          <h2 className="rd-h">Your heading points to {r.bearings![0].name.toLowerCase()}.</h2>
          <div className="rd-fig"><Compass on={on} /></div>
          <div className="rd-dirs rd-fade">{r.bearings!.map((b) => <div key={b.name}>{b.name}<em>{b.fit}</em></div>)}</div>
        </>
      ),
    });
  if (joint && r.shifts.length)
    cards.push({
      c: "#0B2E1F", a: "#C8A45D",
      body: () => (
        <>
          <p className="rd-k">Between programs</p>
          <h2 className="rd-h">What moved.</h2>
          <p className="rd-p">Where your answers shifted from the first program that measured it to the latest.</p>
          <div className="rd-rows">
            {r.shifts.map((s, i) => (
              <div key={s.trait}>
                <b>{s.trait}</b>
                <div className="rd-trk" style={{ margin: "14px 0 10px" }}>
                  <i style={{ "--v": `${s.from}%`, opacity: 0.4 } as CSSProperties} />
                  <i style={{ "--v": `${s.to}%`, "--d": `${0.6 + i * 0.2}s` } as CSSProperties} />
                </div>
                <small>{s.to > s.from ? "Higher" : "Lower"} after {word(s.last)} than after {word(s.first)}.</small>
              </div>
            ))}
          </div>
        </>
      ),
    });
  cards.push({
    c: "#EDE5D3", a: "#7A2E22", paper: true,
    body: () => (
      <>
        <p className="rd-k">{joint ? "Across your programs" : title}</p>
        {r.archetype ? (
          <>
            <h2 className="rd-h xl">{r.archetype.title}.</h2>
            <p className="rd-p">{r.archetype.carry[0]} and {r.archetype.carry[1].toLowerCase()} carry you. Your next gain is in {r.archetype.growth.toLowerCase()}: {r.archetype.step}.</p>
          </>
        ) : (
          <h2 className="rd-h">More programs will finish this picture.</h2>
        )}
        {missing.length > 0 && <p className="rd-s">Not enough answers yet to read {missing.join(", ")}. {joint ? "The next program you finish adds to them." : "Your joint Almanac fills them in as you finish more programs."}</p>}
        <div className="rd-acts">
          <button type="button" className="pri" data-replay>Read again</button>
          <Link href="/account#almanac">Back to your Almanac</Link>
        </div>
      </>
    ),
  });

  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ph = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const go = useCallback((n: number) => setI(Math.max(0, Math.min(cards.length - 1, n))), [cards.length]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [i, go]);

  const cur = cards[i];
  const last = i === cards.length - 1;
  return (
    <div className="rd-stage">
      <div className="rd-wrap">
        <div
          ref={ph}
          className={`rd-ph${paused ? " paused" : ""}`}
          style={{ "--rd-a": cur.a, "--rd-ink": cur.paper ? "#1b1813" : undefined } as CSSProperties}
          aria-roledescription="story"
          aria-label={`Almanac reading, card ${i + 1} of ${cards.length}`}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("a,button")) return;
            timer.current = setTimeout(() => { held.current = true; setPaused(true); }, 250);
          }}
          onPointerUp={(e) => {
            if (timer.current) clearTimeout(timer.current);
            const t = e.target as HTMLElement;
            if (t.closest("[data-replay]")) return go(0);
            if (t.closest("a,button")) return;
            if (held.current) { held.current = false; setPaused(false); return; }
            const box = ph.current!.getBoundingClientRect();
            go(e.clientX - box.left < box.width * 0.32 ? i - 1 : i + 1);
          }}
          onPointerLeave={() => {
            if (timer.current) clearTimeout(timer.current);
            if (held.current) { held.current = false; setPaused(false); }
          }}
        >
          <div className="rd-bars" onAnimationEnd={() => go(i + 1)}>
            {cards.map((_, k) => (
              <div key={`${k}-${k === i ? i : "x"}`} className={`rd-seg${k < i || (last && k === i) ? " done" : ""}${k === i && !last ? " cur" : ""}`}><i /></div>
            ))}
          </div>
          <div className="rd-top"><span>The Almanac</span><span>{joint ? "Joint" : title}</span></div>
          {cards.map((c, k) => (
            <section key={k} className={`rd-card${c.paper ? " paper" : ""}${k === i ? " on" : ""}`} style={{ "--rd-c": c.c, "--rd-a": c.a } as CSSProperties} aria-hidden={k !== i}>
              {c.body(k === i)}
            </section>
          ))}
        </div>
        <p className="rd-hint">Tap the right side to go on, the left to go back, hold to pause, or use the arrow keys.</p>
      </div>
    </div>
  );
}
