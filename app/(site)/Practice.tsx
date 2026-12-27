"use client";

import Link from "next/link";
import { useState } from "react";

const prompts = [
  {
    label: "Notice support",
    question: "Who made a hard day easier?",
    entry: "Maya stayed after the meeting and helped me see where my pitch lost the room. I’ll thank her and ask her to hear my revised opening.",
    source: "Emmons & McCullough (2003)",
    id: "12585811",
    finding: "Across three experiments, people who listed things they were grateful for reported more positive feelings than comparison groups. Other measures of well-being varied.",
  },
  {
    label: "Use a strength",
    question: "Where could you use a strength differently?",
    entry: "I’m good at drawing people out. Instead of defending my pitch, I’ll ask the panel what they needed to hear and listen for one thing I can improve.",
    source: "Dr. Martin Seligman and colleagues (2005)",
    id: "16045394",
    finding: "In a randomized online study, participants who used a signature strength in a new way reported greater happiness at follow-up. The researchers tested several exercises and found that the effects varied.",
  },
  {
    label: "Rethink a setback",
    question: "What do you know for sure?",
    entry: "I didn’t get this promotion. I’m guessing that means I’ve hit my ceiling. Before I decide to leave, I’ll ask which responsibility I need to demonstrate next.",
    source: "Brunwasser, Gillham & Kim (2009)",
    id: "19968381",
    finding: "A review of 17 studies of the Penn Resiliency Program found small reductions in depressive symptoms among young people compared with no intervention. Limited evidence showed no clear advantage over other active programs.",
  },
];

export function Practice() {
  const [index, select] = useState(0);
  const item = prompts[index];
  return (
    <section id="practice" aria-labelledby="practice-title" className="bg-[#001F11] text-[#F2EEE3]">
      <div className="wrap grid lg:grid-cols-2 items-center gap-10 lg:gap-16 py-16 md:py-24">
        <div>
          <p className="mono text-[13px] tracking-widest text-[#E0C294] m-0">SHEET 02 · TRY A SCENARIO</p>
          <h2 id="practice-title" className="title text-[clamp(38px,4vw,60px)] leading-[1.05] my-6">You didn’t get the promotion. What do you do tomorrow?</h2>
          <p className="text-[21px]">Choose a skill to see how you could turn the same setback into a different next step.</p>
          <div role="group" aria-label="Choose a skill" className="grid gap-2 mt-6">
            {prompts.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={index === i} onClick={() => select(i)}
                className="cursor-pointer flex items-center gap-4 px-4 py-3 text-left border border-[#C8A97E] text-[21px] focus-visible:outline-offset-4"
                style={{ color: index === i ? "#001F11" : "#F2EEE3", background: index === i ? "#E0C294" : "transparent" }}>
                <span className="mono text-sm">0{i + 1}</span>{p.label}
                <span className="ml-auto" aria-hidden="true">{index === i ? "✓" : "→"}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="bg-[#F2EEE3] text-[#001F11] p-6 sm:p-9 shadow-[6px_6px_0_#A8842C]">
          <p className="mono text-xs tracking-widest m-0">THE ALMANAC · SAMPLE ENTRY</p>
          <div aria-live="polite" aria-atomic="true">
            <h3 className="title text-[30px] leading-tight my-4">{item.question}</h3>
            <p className="italic text-[21px] leading-snug">“{item.entry}”</p>
          </div>
          <details key={item.id} className="border-t border-[#A8842C] py-4">
            <summary className="cursor-pointer text-lg">Research behind this idea</summary>
            <p>{item.finding}</p>
            <a className="underline underline-offset-4" href={`https://pubmed.ncbi.nlm.nih.gov/${item.id}/`}>{item.source} ↗</a>
            <p className="text-base mb-0">These findings concern the original research. The Vantage created this example independently. The study did not evaluate AAPEX.</p>
          </details>
          <Link className="btn-gold mt-2" href="/programs/aapex">Try the free gratitude lesson</Link>
        </div>
      </div>
    </section>
  );
}
