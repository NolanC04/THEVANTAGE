"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

export interface DomeData { given: string[]; chosen: string[]; cornerstones: string[]; keystone: string | null; capstone: string | null }

type Part = "dome" | "cornerstones" | "keystone" | "capstone" | "garden";

/** The philosophy behind each part, in the order the citadel is built. */
const PARTS: { key: Part; name: string; line: string; ask: string }[] = [
  { key: "dome", name: "The Dome", line: "The given. What is true about you that won't change, and the worldview you live under. The sky the whole citadel is built beneath.", ask: "What is true about you that won't change?" },
  { key: "cornerstones", name: "Cornerstones", line: "Laid first. Four fundamentals everything else is squared to. Move one and every wall goes crooked.", ask: "The four fundamentals you build on" },
  { key: "keystone", name: "Keystone", line: "Your meaning, purpose and why. It sits at the crown of the arch. Pull it and the arch falls.", ask: "Your why, in one line" },
  { key: "capstone", name: "Capstone", line: "Set last. The lantern at the top of the citadel that seals the build into one coherent philosophy.", ask: "Your philosophy, in one line" },
  { key: "garden", name: "The Citadel Garden", line: "The chosen. What you cultivate inside the walls: the vision you're growing, tended season by season.", ask: "What you're cultivating" },
];

const GOLD = "#A8842C";
const INK = "#001F11";

function Scene({ d, sel, pick }: { d: DomeData; sel: Part; pick: (p: Part) => void }) {
  const on = (p: Part) => (sel === p ? 1 : 0.55);
  const glow = (p: Part) => (sel === p ? "url(#glow)" : undefined);
  const trees = 8; // eight plots; one grows for each thing you are cultivating
  const hit = (p: Part) => ({ onClick: () => pick(p), style: { cursor: "pointer" } as const });
  const stones = [d.cornerstones[0], d.cornerstones[1], d.cornerstones[2], d.cornerstones[3]];
  return (
    <svg viewBox="0 0 560 420" width="100%" role="img" aria-label="Your Dome: a citadel on four cornerstones under a glass dome, with a keystone over the gate, a lantern capstone on the citadel walls and a garden inside the walls">
      <defs>
        <radialGradient id="sky" cx="50%" cy="20%" r="80%"><stop offset="0" stopColor="#F7F1E1" /><stop offset="1" stopColor="#E6DCC4" /></radialGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8A97E" stopOpacity=".28" /><stop offset="1" stopColor="#C8A97E" stopOpacity=".06" /></linearGradient>
        <filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width="560" height="420" fill="url(#sky)" />
      <radialGradient id="lamp" cx="50%" cy="24%" r="60%"><stop offset="0" stopColor="#F6DFA0" stopOpacity=".55" /><stop offset=".6" stopColor="#F6DFA0" stopOpacity=".08" /><stop offset="1" stopColor="#F6DFA0" stopOpacity="0" /></radialGradient>
      {/* ground and plinth */}
      <rect x="0" y="352" width="560" height="68" fill="#D8CCAE" />
      <rect x="60" y="336" width="440" height="18" fill="#CBBD9B" stroke={INK} strokeWidth="1.2" />

      {/* The Dome: the given, the sky the citadel lives under */}
      <g {...hit("dome")} opacity={on("dome")} filter={glow("dome")}>
        <path d="M70 336 A210 230 0 0 1 490 336 Z" fill="url(#glass)" stroke={GOLD} strokeWidth="2.5" />
        <path d="M70 336 A210 230 0 0 1 490 336 Z" fill="url(#lamp)" />
        {[-150, -90, -30, 30, 90, 150].map((dx) => (
          <path key={dx} d={`M280 106 Q${280 + dx * 1.05} ${150} ${280 + dx * 1.4} 336`} fill="none" stroke={GOLD} strokeWidth=".8" opacity=".7" />
        ))}
        {[160, 220, 280].map((y) => {
          const w = Math.sqrt(Math.max(0, 1 - ((336 - y) / 230) ** 2)) * 210;
          return <path key={y} d={`M${280 - w} ${y} Q280 ${y - 14} ${280 + w} ${y}`} fill="none" stroke={GOLD} strokeWidth=".8" opacity=".6" />;
        })}
      </g>

      {/* The Citadel Garden: the chosen, cultivated inside the walls */}
      <g {...hit("garden")} opacity={on("garden")} filter={glow("garden")}>
        {/* terraces, three a side */}
        {[0, 1, 2].map((t) => (
          <g key={t}>
            <path d={`M${92 + t * 12} 336 Q${130 + t * 8} ${300 - t * 16} ${188} ${306 - t * 14} L188 336 Z`} fill={["#B7C493", "#A3B57F", "#8FA56D"][t]} stroke="#6F8456" strokeWidth=".8" />
            <path d={`M372 ${306 - t * 14} Q${430 - t * 8} ${300 - t * 16} ${468 - t * 12} 336 L372 336 Z`} fill={["#B7C493", "#A3B57F", "#8FA56D"][t]} stroke="#6F8456" strokeWidth=".8" />
          </g>
        ))}
        {/* the river through the garden, and the path to the gate */}
        <path d="M20 376 Q160 364 280 372 T540 368" fill="none" stroke="#7FA0B0" strokeWidth="5" opacity=".8" />
        <path d="M272 354 L262 370 M288 354 L298 370" stroke="#B9A57E" strokeWidth="2" />
        {Array.from({ length: trees }, (_, i) => {
          const left = i % 2 === 0;
          const k = Math.floor(i / 2);
          const x = left ? 118 + k * 18 : 442 - k * 18;
          const y = (left ? 304 : 304) - k * 9;
          const grown = i < d.chosen.length;
          return (
            <g key={i}>
              <rect x={x - 2} y={y} width="4" height="14" fill="#6B5537" />
              <circle cx={x} cy={y - 6} r={grown ? 12 : 9} fill={grown ? "#4F6B3A" : "#A9B78F"} />
              <circle cx={x - 5} cy={y - 2} r={grown ? 7 : 5} fill={grown ? "#5E7C45" : "#B7C493"} />
              {grown && <><circle cx={x + 4} cy={y - 10} r="2.2" fill="#C8A97E" /><circle cx={x - 3} cy={y - 13} r="1.8" fill="#6B1E2A" /></>}
            </g>
          );
        })}
      </g>

      {/* The citadel: square walls under the round dome */}
      <g>
        <rect x="200" y="226" width="160" height="110" fill="#E9DFC6" stroke={INK} strokeWidth="1.6" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={200 + i * 20 + 2} y="216" width="12" height="10" fill="#E9DFC6" stroke={INK} strokeWidth="1.2" />)}
        <rect x="190" y="196" width="26" height="140" fill="#E2D6B9" stroke={INK} strokeWidth="1.4" />
        <rect x="344" y="196" width="26" height="140" fill="#E2D6B9" stroke={INK} strokeWidth="1.4" />
        <path d="M188 196 L203 178 L218 196 Z M342 196 L357 178 L372 196 Z" fill="#6B1E2A" />
        {[250, 300].map((x) => <rect key={x} x={x} y="250" width="10" height="16" fill="#001F11" opacity=".75" />)}
        <path d="M262 336 V298 A18 18 0 0 1 298 298 V336 Z" fill="#3A3226" stroke={INK} strokeWidth="1.4" />
        <path d="M268 336 V300 A12 12 0 0 1 292 300 V336" fill="none" stroke="#C8A97E" strokeWidth="1" opacity=".7" />
      </g>

      {/* Keystone: the crown of the gate arch */}
      <g {...hit("keystone")} opacity={on("keystone")} filter={glow("keystone")}>
        <path d="M272 278 L288 278 L285 292 L275 292 Z" fill={d.keystone ? GOLD : "#D7C9A6"} stroke={INK} strokeWidth="1.2" />
      </g>

      {/* Cornerstones: four fundamentals at the plinth corners */}
      <g {...hit("cornerstones")} opacity={on("cornerstones")} filter={glow("cornerstones")}>
        {[[178, 320], [358, 320], [206, 306], [330, 306]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width={i < 2 ? 24 : 16} height={i < 2 ? 18 : 12} fill={stones[i] ? GOLD : "#D7C9A6"} stroke={INK} strokeWidth="1.2" />
            <text x={x + (i < 2 ? 12 : 8)} y={y + (i < 2 ? 13 : 9)} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize={i < 2 ? 9 : 7} fill={INK}>{i + 1}</text>
          </g>
        ))}
      </g>

      {/* Capstone: the lantern on top of the citadel, set last */}
      <g {...hit("capstone")} opacity={on("capstone")} filter={glow("capstone")}>
        <rect x="268" y="200" width="24" height="16" fill={d.capstone ? "#F2D38A" : "#E8DDC2"} stroke={GOLD} strokeWidth="1.6" />
        <path d="M264 200 L280 182 L296 200 Z" fill={d.capstone ? GOLD : "#D7C9A6"} stroke={INK} strokeWidth="1" />
        <circle cx="280" cy="208" r={d.capstone ? 26 : 14} fill="#F2D38A" opacity={d.capstone ? 0.35 : 0.12} />
        {d.capstone && [-60, -30, 0, 30, 60].map((a) => (
          <line key={a} x1="280" y1="208" x2={280 + Math.sin((a * Math.PI) / 180) * 70} y2={208 + Math.cos((a * Math.PI) / 180) * 70} stroke="#F2D38A" strokeWidth="1.2" opacity=".5" />
        ))}
      </g>

      <text x="280" y="396" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="2" fill="#55534D">CIRCUMSTANCE ABOVE · STRUCTURE BELOW · MEANING WITHIN</text>
    </svg>
  );
}

function listOf(d: DomeData, p: Part): string[] {
  if (p === "dome") return d.given;
  if (p === "garden") return d.chosen;
  if (p === "cornerstones") return d.cornerstones.filter(Boolean);
  if (p === "keystone") return d.keystone ? [d.keystone] : [];
  return d.capstone ? [d.capstone] : [];
}

/** The Dome as an illustrated citadel. Select a part to read what it means and what you've laid there; edit below. */
export function DomeCitadel({ initial }: { initial: DomeData }) {
  const [d, setD] = useState<DomeData>({ ...initial, cornerstones: [0, 1, 2, 3].map((i) => initial.cornerstones[i] ?? "") });
  const [sel, setSel] = useState<Part>("dome");
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");
  const [err, setErr] = useState("");
  const part = PARTS.find((p) => p.key === sel)!;
  const laid = listOf(d, sel);
  const set = (patch: Partial<DomeData>) => { setD((x) => ({ ...x, ...patch })); setState("idle"); };

  return (
    <div className="mt-8 grid gap-8">
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <div style={{ border: "1px solid #001F11", background: "#F7F4EC" }} className="p-2">
          <Scene d={d} sel={sel} pick={setSel} />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Parts of the Dome">
            {PARTS.map((p) => (
              <button key={p.key} type="button" aria-pressed={sel === p.key} onClick={() => setSel(p.key)} className="label text-[15px] px-3 min-h-[44px] cursor-pointer"
                style={{ border: "1.5px solid #001F11", background: sel === p.key ? "#001F11" : "transparent", color: sel === p.key ? "#F2EEE3" : "#001F11" }}>
                {p.name}
              </button>
            ))}
          </div>
          <div className="p-5" style={{ border: "1px solid #001F11", background: "#F7F4EC" }} aria-live="polite">
            <p className="mono text-[12px] tracking-[.12em] m-0" style={{ color: "#55534D" }}>{part.name.toUpperCase()}</p>
            <p className="mt-2 mb-0 text-[18px] leading-relaxed">{part.line}</p>
            <p className="mono text-[11px] tracking-[.1em] mt-4 mb-1" style={{ color: "#55534D" }}>WHAT YOU&apos;VE LAID HERE</p>
            {laid.length ? (
              <ul className="m-0 pl-5 text-[18px]">{laid.map((x, i) => <li key={i}>{x}</li>)}</ul>
            ) : (
              <p className="m-0 text-[16px] italic" style={{ color: "#55534D" }}>Nothing yet. {part.ask}.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="field">
          <label htmlFor="dome-given">The Dome · what is given</label>
          <textarea id="dome-given" rows={5} value={d.given.join("\n")} placeholder="One per line: what is true about you that won't change" onChange={(e) => set({ given: e.target.value.split("\n") })} />
        </div>
        <div className="field">
          <label htmlFor="dome-chosen">The Citadel Garden · what you&apos;re cultivating</label>
          <textarea id="dome-chosen" rows={5} value={d.chosen.join("\n")} placeholder="One per line: the vision you chose and are growing" onChange={(e) => set({ chosen: e.target.value.split("\n") })} />
        </div>
        <fieldset className="field m-0 p-0 border-0">
          <legend className="mono text-[12px] tracking-[.1em] mb-2" style={{ color: "#3A3A38" }}>CORNERSTONES · FOUR FUNDAMENTALS</legend>
          <div className="grid gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <label htmlFor={`cs-${i}`} className="sr-only">Cornerstone {i + 1}</label>
                <input id={`cs-${i}`} value={d.cornerstones[i]} placeholder={`Cornerstone ${i + 1}`} onChange={(e) => set({ cornerstones: d.cornerstones.map((v, j) => (j === i ? e.target.value : v)) })} style={{ marginTop: 0 }} />
              </div>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-6 content-start">
          <div className="field">
            <label htmlFor="dome-key">Keystone · your why</label>
            <input id="dome-key" value={d.keystone ?? ""} placeholder="Pull this and the arch falls" onChange={(e) => set({ keystone: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="dome-cap">Capstone · your philosophy in one line</label>
            <input id="dome-cap" value={d.capstone ?? ""} placeholder="The line that seals it, set last" onChange={(e) => set({ capstone: e.target.value })} />
          </div>
        </div>
      </div>
      {state === "failed" && <p role="alert" className="error m-0">Your Dome didn&apos;t save: {err}</p>}
      <div>
        <button
          type="button"
          className="btn-gold"
          disabled={state === "busy"}
          onClick={async () => {
            setState("busy");
            try {
              await postJSON("/api/dome", { given: d.given.join("\n"), chosen: d.chosen.join("\n"), cornerstones: d.cornerstones, keystone: d.keystone ?? "", capstone: d.capstone ?? "" });
              setState("saved");
            } catch (e) {
              setErr((e as Error).message);
              setState("failed");
            }
          }}
        >
          {state === "busy" ? "Saving…" : state === "failed" ? "Retry" : state === "saved" ? "Saved" : "Save my Dome"}
        </button>
      </div>
    </div>
  );
}
