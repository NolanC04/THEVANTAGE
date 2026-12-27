"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import "./guide.css";

const guides = [
  {
    title: "Make a decision", art: "brass-scales-candlelight",
    lead: "What would each choice cost you?",
    tip: "Compare two options against one thing you want to protect. Find a way to test the tradeoff before committing.",
    questions: ["Which two options are you weighing?", "What matters most in this choice?", "What could you check before deciding?"],
    examples: ["Take the promotion or keep my current role", "Two evenings at home with my kids each week", "Ask the team lead how often the last manager worked late"],
    review: "Which option protects what matters, and what would you give up?",
  },
  {
    title: "Recover from a setback", art: "ruined-aqueducts",
    lead: "What happened, and what are you assuming?",
    tip: "Separate an event from the story you’re telling yourself. Choose one action that could give you better information.",
    questions: ["What happened in plain terms?", "What conclusion are you jumping to?", "What would help you test that conclusion?"],
    examples: ["My proposal was turned down", "I’m assuming the client has lost confidence in me", "Ask which part of the proposal missed the mark"],
    review: "What evidence changed your first interpretation?",
  },
  {
    title: "Build a habit", art: "hand-gripping-stone-hammer",
    lead: "When will you actually do it?",
    tip: "Attach a small action to something you already do. Give yourself a smaller version for the days when time runs short.",
    questions: ["What everyday event will be your cue?", "What will you do right after it?", "What’s the smallest version you can still do?"],
    examples: ["I put my dinner plate in the sink", "Walk around the block", "Walk to the mailbox and back"],
    review: "Did the cue work? What would make tomorrow’s start easier?",
  },
];

export function FieldGuide() {
  const [index, setIndex] = useState(0);
  const [notes, setNotes] = useState(() => guides.map(() => ["", "", "", ""]));
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const guide = guides[index];
  const answers = notes[index];
  const questions = [...guide.questions, "When will you try it?"];
  const action = index === 2 ? `Cue — ${answers[0]}\nAction — ${answers[1]}\nOn a busy day — ${answers[2]}` : answers[2];
  const plan = ["THE VANTAGE BY LANGFORD", guide.title, ...questions.map((q, i) => q + "\n" + answers[i]), "My next step\n" + action, "Afterwards\n" + guide.review].join("\n\n");
  function select(i: number) {
    setIndex(i);
    setReady(false);
    heading.current?.focus();
    heading.current?.scrollIntoView({block: "start"});
  }
  return (
    <>
      <section className="field-hero" aria-labelledby="welcome">
        <div className="wrap">
          <div className="mono text-xs tracking-widest text-[#EAC68C]">THE VANTAGE &nbsp; / &nbsp; FIELD GUIDE 01</div>
          <h1 id="welcome">What do you need<br />to <em>work through?</em></h1>
          <p>Answer four questions. Download a plan for this week. Free, no sign-in required.</p>
          <div className="grid gap-2 max-w-[445px]">
            {guides.map((g,i) => <button key={g.title} onClick={() => select(i)}>
              <span className="mono text-xs text-[#EAC68C]">0{i+1}</span>{g.title}<svg className="ml-auto shrink-0" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M3 10h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
            </button>)}
          </div>
          <Link href="/programs/aapex">Or try the free lesson on gratitude →</Link>
        </div>
      </section>
      <section className="wrap grid lg:grid-cols-[.9fr_1.1fr] gap-10 lg:gap-20 py-14 md:py-24" id="guide" aria-labelledby="exercise">
        <div>
          <h2 ref={heading} tabIndex={-1} id="exercise" className="title scroll-mt-6 text-[clamp(36px,4vw,58px)] leading-none m-0">{guide.lead}</h2>
          <p className="text-xl leading-snug my-5">{guide.tip}</p>
          <div role="group" aria-label="Change exercise" className="flex flex-wrap gap-2 mb-6">
            {guides.map((g,i) => <button key={g.title} type="button" aria-pressed={i===index} onClick={() => select(i)} className="border cursor-pointer py-2 px-3 text-lg aria-pressed:bg-[#001F11] aria-pressed:text-white">{["Decision","Setback","Habit"][i]}</button>)}
          </div>
          <div className="hidden lg:block h-64 bg-cover bg-center outline outline-offset-[-9px] outline-[#BF9958]" style={{backgroundImage: `url(/images/paintings/${guide.art}.jpg)`}} />
        </div>
        <div ref={paper} tabIndex={-1} className="field-paper ph-no-capture scroll-mt-5">
          <p className="mono text-xs tracking-widest text-[#6B1E2A] mt-0 mb-5">ALMANAC EXERCISE &nbsp; / &nbsp; 0{index+1}</p>
          {ready ? <div aria-live="polite">
            <h3 className="title text-4xl m-0">Your plan for the week</h3>
            <p className="italic text-2xl">{answers[3]}</p>
            <p className="text-2xl whitespace-pre-line">{action}</p>
            {index !== 2 && <p className="text-lg">{guide.questions[1]}<br />{answers[1]}</p>}
            <p className="border-t pt-4 text-xl">Afterwards, ask yourself<br /><em>{guide.review}</em></p>
            <div className="flex flex-wrap gap-4 items-center">
              <a className="btn-gold" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(plan)} download="Vantage-plan.txt">Download plan</a>
              <button onClick={() => setReady(false)} className="underline cursor-pointer text-lg">Edit answers</button>
            </div>
          </div> : <form autoComplete="off" onSubmit={e=>{e.preventDefault(); setReady(true); paper.current?.focus(); paper.current?.scrollIntoView();}}>
            {questions.map((q,i) => <label key={q} className="block text-xl mb-5">{q}
              <input required pattern=".*\S.*" title="Enter an answer" maxLength={240} className="w-full bg-transparent text-lg border-b border-[#A8842C] py-2 placeholder:text-[#69645A]" placeholder={guide.examples[i] ?? "Tomorrow at 9 a.m."} value={answers[i]} onChange={e=>setNotes(notes.map((row,j)=>j===index?row.map((v,k)=>i===k?e.target.value:v):row))} />
            </label>)}
            <button className="btn-gold" type="submit">Build my plan →</button>
          </form>}
          <p className="mb-0 text-base">Your answers stay on this page. Download your plan before leaving.</p>
        </div>
      </section>
    </>
  );
}
