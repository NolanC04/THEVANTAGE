"use client";
import Link from "next/link";
import { useState } from "react";
import type { Page, Choice, Scenario } from "@/lib/airman/launchpad";

const pad = (n: number) => String(n).padStart(2, "0");
const PART: Record<string, string> = { checkin: "Check in", lesson: "Lesson", check: "Check", booklet: "Booklet", scenario: "Scenario", almanac: "Almanac", break: "Break", close: "Close" };

function Plate({ src, name }: { src?: string; name?: string }) {
  if (!src) return null;
  return (
    <figure style={{ margin: 0, border: "1px solid var(--color-border)", borderRadius: 14, overflow: "hidden", background: "var(--color-card)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={name ? `Plate: ${name}` : ""} style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }} />
      {name && <figcaption className="k" style={{ padding: "8px 12px" }}>Plate · {name}</figcaption>}
    </figure>
  );
}

function Primer({ text }: { text?: string }) {
  if (!text) return null;
  return <p style={{ margin: 0, fontStyle: "italic", fontSize: 18, lineHeight: 1.45, borderLeft: "3px solid var(--color-primary)", paddingLeft: 12 }}>{text}</p>;
}

function Options({ options, onPick, picked, answer, reveal }: { options: string[]; onPick: (i: number) => void; picked: number | null; answer?: number; reveal: boolean }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
      {options.map((o, i) => {
        const right = reveal && answer === i;
        const wrong = reveal && picked === i && answer !== i;
        return (
          <li key={i}>
            <button
              type="button"
              onClick={() => onPick(i)}
              aria-pressed={picked === i}
              disabled={picked !== null}
              style={{ width: "100%", textAlign: "left", display: "flex", gap: 12, alignItems: "flex-start", minHeight: 52, padding: "12px 14px", borderRadius: 12, cursor: picked === null ? "pointer" : "default", font: "inherit", fontSize: 16, color: "var(--color-ink)",
                border: `1.5px solid ${right ? "var(--color-activity-border)" : picked === i ? "var(--color-primary)" : "var(--color-border-input)"}`,
                background: right ? "var(--color-activity)" : picked === i ? "var(--color-card)" : "var(--color-field)", opacity: wrong ? 0.75 : 1 }}
            >
              <strong style={{ minWidth: 18 }}>{String.fromCharCode(65 + i)}</strong>
              <span>{o}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Check({ c }: { c: Choice }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Primer text={c.primer} />
      <h2 style={{ margin: 0, fontSize: 22 }}>{c.prompt}</h2>
      <Options options={c.options} onPick={setPicked} picked={picked} answer={c.answer} reveal={reveal} />
      {picked !== null && !reveal && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <p className="help" style={{ margin: 0 }}>Locked in. Wait for the split, then:</p>
          {c.answer !== undefined && <button type="button" className="btn-ghost" onClick={() => setReveal(true)}>Show the answer</button>}
        </div>
      )}
      {reveal && c.note && <p style={{ margin: 0 }}>{c.answer === picked ? "Right. " : ""}{c.note}</p>}
    </div>
  );
}

function ScenarioCard({ s, i, total }: { s: Scenario; i: number; total: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <section className="card" style={{ display: "grid", gap: 12 }}>
      <Primer text={s.primer} />
      <Plate src={s.plate} />
      <span className="k">Scenario {i + 1} of {total} · {s.title}</span>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{s.text}</p>
      <Options options={s.options} onPick={setPicked} picked={picked} reveal={false} />
      {picked !== null && <p className="help" style={{ margin: 0 }}>Your call is made. Now defend it out loud. There&apos;s no answer key: the reasoning is the point.</p>}
    </section>
  );
}

/** One Launchpad section, as a learner sees it on their phone. */
export function LaunchpadPage({ page, live }: { page: Page; live?: boolean }) {
  const m = page.mod;
  const mn = page.module;
  const head = `${pad(page.i)} · ${page.t} · ${PART[page.part]}${mn ? ` · M${pad(mn)}` : ""} · ${page.min} min`;
  return (
    <article style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span className="k">{live ? "Live · " : ""}Step {head}</span>
        <span className="k">Lineup {page.lineup}</span>
      </div>
      {page.drafted && <p className="help" style={{ margin: 0 }}>Drafted from this module&apos;s booklet. The facilitator deck for this lineup is still being built.</p>}

      {page.part === "checkin" && (
        <>
          <span className="k">Tonight&apos;s set</span>
          <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.15 }}>{page.name}</h1>
          <p style={{ margin: 0, fontStyle: "italic", fontSize: 19 }}>{page.hook}</p>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {page.modules.map((x) => (
              <li key={x.n} className="card" style={{ display: "grid", gridTemplateColumns: "56px 1fr", gap: 10, alignItems: "center" }}>
                <span className="k">{x.t}</span>
                <span><strong>M{pad(x.n)} · {x.title}</strong><br /><span className="help">{x.phase}</span></span>
              </li>
            ))}
          </ol>
          <p style={{ margin: 0 }}>{page.learner}</p>
        </>
      )}

      {m && page.part === "lesson" && (
        <>
          <Plate src={m.lesson.plate ?? m.plate} name={m.lesson.plate_name ?? m.plate_name} />
          <span className="k">Module {pad(mn!)} · {m.phase} · The lesson</span>
          <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.15 }}>{m.hook}</h1>
          <p className="help" style={{ margin: 0 }}>{page.learner}</p>
          {m.lesson.cards.map((c, i) => (
            <section key={i} className="card" style={{ display: "grid", gap: 6 }}>
              <span className="k">{c.kicker}</span>
              <h2 style={{ margin: 0, fontSize: 20 }}>{c.title}</h2>
              <p style={{ margin: 0, lineHeight: 1.55 }}>{c.body}</p>
              {c.cite && <span className="help">{c.cite}</span>}
            </section>
          ))}
        </>
      )}

      {m && page.part === "check" && (m.check ? <Check c={m.check} /> : <p>Your facilitator runs this check out loud.</p>)}

      {m && page.part === "booklet" && (
        <>
          <Primer text={m.booklet.primer} />
          <h1 style={{ margin: 0, fontSize: 26 }}>Open the booklet. Mark one line you doubt.</h1>
          <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 6, fontSize: 17 }}>
            {m.booklet.chapters.map((c, i) => <li key={i}>{c}</li>)}
          </ol>
          <p className="help" style={{ margin: 0 }}>Underline the line you&apos;d push back on. Two of them go into the scenario.</p>
          <Link className="btn" href={`/airman/app/m/${mn}#booklet`}>Open the M{pad(mn!)} booklet</Link>
        </>
      )}

      {m && page.part === "scenario" && m.scenarios.map((s, i) => <ScenarioCard key={i} s={s} i={i} total={m.scenarios.length} />)}

      {m && page.part === "almanac" && (
        <>
          <Primer text={m.almanac.primer} />
          <span className="k">Almanac · silence in the room</span>
          <h1 style={{ margin: 0, fontSize: 26 }}>{m.almanac.title}</h1>
          {m.almanac.lead && <p style={{ margin: 0, fontSize: 17 }}>{m.almanac.lead}</p>}
          <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 8, fontSize: 17, lineHeight: 1.45 }}>
            {m.almanac.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          {m.almanac.private && <p className="help" style={{ margin: 0 }}>{m.almanac.private} They stay yours.</p>}
          <Link className="btn" href={`/airman/app/m/${mn}`}>Write your Almanac entry</Link>
          <p className="help" style={{ margin: 0 }}>Only you can open your Almanac.</p>
          {m.almanac.closing.length > 0 && (
            <section className="card" style={{ display: "grid", gap: 4 }}>
              <span className="k">The closing law</span>
              {m.almanac.closing.map((l, i) => <p key={i} style={{ margin: 0, fontSize: 18, fontWeight: i < 2 ? 600 : 400 }}>{l}</p>)}
            </section>
          )}
        </>
      )}

      {page.part === "break" && (
        <>
          <span className="k">Break · ten minutes</span>
          <h1 style={{ margin: 0, fontSize: 28 }}>One line: what stuck? Then put the phone down.</h1>
          {m && m.between.length > 0 && (
            <section className="card" style={{ display: "grid", gap: 8 }}>
              <span className="k">Between now and next time</span>
              {m.between.map(([t, d]) => <p key={t} style={{ margin: 0 }}><strong>{t}.</strong> {d}</p>)}
            </section>
          )}
          {(() => {
            const nx = page.modules.find((x) => x.n !== mn && page.modules.indexOf(x) > page.modules.findIndex((y) => y.n === mn));
            return nx ? <p style={{ margin: 0 }}><span className="k">Next · {nx.t}</span><br /><strong>M{pad(nx.n)} · {nx.title}</strong> · {nx.phase}</p> : null;
          })()}
        </>
      )}

      {page.part === "close" && page.close && (
        <>
          <span className="k">Close · Lineup {page.lineup}</span>
          <h1 style={{ margin: 0, fontSize: 26 }}>One line each.</h1>
          <p style={{ margin: 0, fontStyle: "italic", fontSize: 19 }}>{page.close.line}</p>
          <section className="card-activity" style={{ display: "grid", gap: 8 }}>
            <span className="k">Your field set · the next two weeks</span>
            <p style={{ margin: 0 }}>{page.close.field_set_lead}</p>
            {page.close.field_set.map(([k, v]) => <p key={k} style={{ margin: 0 }}><strong>{k}</strong> · {v}</p>)}
            <p className="help" style={{ margin: 0 }}>{page.close.report}</p>
          </section>
          <Link className="btn-ghost" href="/airman/app/field-set">Open the field set</Link>
        </>
      )}

      {page.next && (page.part === "close" || page.part === "break") && (
        <section className="card" style={{ display: "grid", gap: 6 }}>
          <span className="k">What&apos;s next · Lineup {page.next.lineup}</span>
          <strong style={{ fontSize: 18 }}>{page.next.name}</strong>
          <span className="help">{page.next.modules}</span>
          {page.next.dates.map((d) => <span key={d}>{d}</span>)}
          <span className="help">{page.next.detail}</span>
          <p style={{ margin: 0 }}>Pick your date before you leave. Seats go to the people who ask first.</p>
        </section>
      )}
    </article>
  );
}
