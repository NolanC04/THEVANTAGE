"use client";
import { useState } from "react";

const FORMATS = [
  { name: "Digital", desc: "Read in The Vantage app" },
  { name: "Print + digital", desc: "Bound paperback, plus the app edition" },
];

/** Format choice. One price, set by Nolan (26 Dec 2026). Checkout is not open yet. */
export function Formats({ price }: { price: string }) {
  const [f, setF] = useState(0);
  return (
    <div className="flex flex-col gap-2.5" role="group" aria-label="Format">
      {FORMATS.map((x, i) => (
        <button
          key={x.name}
          type="button"
          aria-pressed={f === i}
          onClick={() => setF(i)}
          className="flex justify-between items-center gap-4 text-left p-5 min-h-[64px] cursor-pointer"
          style={{ background: f === i ? "#1C1C1C" : "transparent", border: f === i ? "1.5px solid #EDEDED" : "1px solid #3A3A3A", color: "#EDEDED" }}
        >
          <span className="flex flex-col gap-1">
            <span className="label text-[20px]">{x.name}</span>
            <span className="text-[17px]" style={{ color: "#BDBDBD" }}>{x.desc}</span>
          </span>
          <span className="mono text-[14px]">{price}</span>
        </button>
      ))}
    </div>
  );
}
