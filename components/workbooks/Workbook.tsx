"use client";
import "./workbook.css";
import { useMemo, useState } from "react";
import type { Workbook as WB, WorkbookItem } from "@/lib/workbooks/types";

type Answers = Record<string, string | number | boolean>;
export type WorkbookSaved = { answers: Answers; step: number; saved_at: string } | null;

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const score = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null; };

async function post(body: unknown) {
  const r = await fetch("/api/workbooks/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "The save didn't go through."), { status: r.status });
  return j as { saved_at: string };
}

/** A Paideia Almanac workbook, one step at a time. Answers save to the member's private Almanac. */
export function Workbook({ wb, saved, pdfHref }: { wb: WB; saved: WorkbookSaved; pdfHref?: string }) {
  const [showEx, setShowEx] = useState(false);
  const [a, setA] = useState<Answers>(saved?.answers ?? {});
  const [step, setStep] = useState(saved?.step ?? 0);
  const [dirty, setDirty] = useState(false);
  const [st, setSt] = useState<{ busy: boolean; at: string | null; err: string | null }>({ busy: false, at: saved?.saved_at ?? null, err: null });

  const set = (k: string, v: string | number | boolean) => { setA((p) => ({ ...p, [k]: v })); setDirty(true); };
  const s = wb.steps[step];

  // The member's own words: their strongest item and their one step for the week.
  const summary = useMemo(() => {
    let best = "", top = -1;
    for (let r = 1; r <= 3; r++) {
      const what = String(a[`s2_scores_${r}_0`] ?? "").trim();
      const t = (score(a[`s2_scores_${r}_1`]) ?? 0) + (score(a[`s2_scores_${r}_2`]) ?? 0);
      if (what && t > top) { top = t; best = what; }
    }
    const next = String(a.s7_q3 ?? "").trim();
    const parts = ["I help", "to", "by"].map((w, i) => [w, String(a[`s8_value_${i}`] ?? "").trim()] as const);
    const value = parts.every(([, v]) => v) ? parts.map(([w, v]) => `${w} ${v}`).join(" ") : "";
    return [value ? `Blueprint: ${value}` : best && `Rare value: ${best}`, next && `This week: ${next}`].filter(Boolean).join(" · ");
  }, [a]);

  async function save() {
    setSt((x) => ({ ...x, busy: true, err: null }));
    const body = { slug: wb.slug, answers: a, step, summary };
    try {
      let res;
      try { res = await post(body); }
      catch (e) {
        const code = (e as { status?: number }).status;
        if (code && code < 500) throw e;
        res = await post(body); // one silent retry for network and server errors
      }
      setSt({ busy: false, at: res.saved_at, err: null });
      setDirty(false);
    } catch (e) {
      setSt((x) => ({ ...x, busy: false, err: (e as Error).message || "The save didn't go through." }));
    }
  }

  const go = (n: number) => { setStep(n); if (typeof window !== "undefined") document.getElementById("wb-step")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className="wb">
      <nav aria-label="Steps" className="wb-steps">
        <ol>
          {wb.steps.map((x, i) => (
            <li key={x.id}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>
                <span className="wb-num">{i + 1}</span>
                <span>{x.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {pdfHref && <a className="wb-pdf" href={pdfHref}>Download the fillable PDF</a>}
      </nav>

      <section id="wb-step" className="wb-body" aria-labelledby="wb-step-title">
        <p className="eyebrow">{s.kicker}</p>
        <h2 id="wb-step-title" className="h2 mt-4">{s.title}</h2>
        {s.intro.map((t, i) => <p key={i} className="body mt-5 max-w-[44rem]">{t}</p>)}

        {s.example && wb.examplePerson && (
          <div className="wb-ex">
            <button type="button" className="wb-ex-btn" aria-expanded={showEx} onClick={() => setShowEx((v) => !v)}>{showEx ? "Hide the worked example" : "See a worked example"}</button>
            {showEx && (
              <div className="wb-ex-body">
                <p className="wb-ex-who">{wb.examplePerson}</p>
                {s.example.map((line, i) => <p key={i} className="wb-ex-line">{line}</p>)}
              </div>
            )}
          </div>
        )}

        <div className="wb-items">
          {s.items.map((it) => <Item key={it.id} it={it} a={a} set={set} />)}
        </div>

        <aside className="wb-why" aria-label={s.why.cite ? "Why it works" : "A note on this step"}>
          <p className="wb-why-k">{s.why.cite ? "Why it works" : "A note on this step"}</p>
          <p className="wb-why-t">{s.why.text}</p>
          {s.why.cite && <p className="wb-why-c">{s.why.cite}</p>}
        </aside>

        <div className="wb-save">
          <button type="button" className="btn-gold" onClick={save} disabled={st.busy}>{st.busy ? "Saving…" : st.at ? "Save again" : "Save to my Almanac"}</button>
          {st.err ? (
            <span role="alert" className="error m-0">{st.err} <button type="button" className="btn-line ml-2" onClick={save}>Retry</button></span>
          ) : (
            <span role="status" className="wb-state">{dirty ? "Unsaved changes" : st.at ? `Saved to your Almanac · ${when(st.at)}` : ""}</span>
          )}
        </div>

        <div className="wb-nav rule-top">
          {step > 0 ? <button type="button" className="btn-line" onClick={() => go(step - 1)}>← {wb.steps[step - 1].title}</button> : <span />}
          {step < wb.steps.length - 1 ? <button type="button" className="btn-line" onClick={() => go(step + 1)}>{wb.steps[step + 1].title} →</button> : <span />}
        </div>
        <p className="wb-private">Your Almanac is private. Only you can read what you save here.</p>
      </section>
    </div>
  );
}

function Field({ id, label, a, set, rows = 1, hideLabel = false, inputMode }: { id: string; label: string; a: Answers; set: (k: string, v: string) => void; rows?: number; hideLabel?: boolean; inputMode?: "numeric" }) {
  const v = typeof a[id] === "string" || typeof a[id] === "number" ? String(a[id]) : "";
  return (
    <label className="wb-field">
      <span className={hideLabel ? "sr-only" : "wb-label"}>{label}</span>
      {rows > 1
        ? <textarea rows={rows} value={v} onChange={(e) => set(id, e.target.value)} />
        : <input type="text" inputMode={inputMode} value={v} onChange={(e) => set(id, e.target.value)} />}
    </label>
  );
}

function Score({ id, label, a, set }: { id: string; label: string; a: Answers; set: (k: string, v: string | number) => void }) {
  const v = score(a[id]);
  return (
    <fieldset className="wb-score">
      <legend className="sr-only">{label}</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-pressed={v === n} aria-label={`${label}: ${n}`} onClick={() => set(id, n)}>{n}</button>
      ))}
    </fieldset>
  );
}

function Item({ it, a, set }: { it: WorkbookItem; a: Answers; set: (k: string, v: string | number | boolean) => void }) {
  switch (it.type) {
    case "text":
      return <Field id={it.id} label={it.label} a={a} set={set} rows={it.lines + 1} />;
    case "scores":
      return (
        <div>
          <p className="wb-label">{it.label}</p>
          {it.anchors && (
            <table className="wb-anchors">
              <caption className="sr-only">What the scores mean</caption>
              <thead><tr><th scope="col"><span className="sr-only">Score</span></th>{it.anchors.map((x) => <th key={x.name} scope="col">{x.name}</th>)}</tr></thead>
              <tbody>
                {[1, 3, 5].map((n, k) => (
                  <tr key={n}><th scope="row">{n}</th>{it.anchors!.map((x) => <td key={x.name}>{x.levels[k]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          )}
          {Array.from({ length: it.rows }, (_, r) => (
            <div key={r} className="wb-scorerow">
              <span className="wb-num">{r + 1}</span>
              <Field id={`${it.id}_${r + 1}_0`} label={`${it.cols[0]}, item ${r + 1}`} a={a} set={set} hideLabel />
              <div><span className="wb-mini">Want</span><Score id={`${it.id}_${r + 1}_1`} label={`Want, item ${r + 1}`} a={a} set={set} /></div>
              <div><span className="wb-mini">Rarity</span><Score id={`${it.id}_${r + 1}_2`} label={`Rarity, item ${r + 1}`} a={a} set={set} /></div>
            </div>
          ))}
        </div>
      );
    case "chart":
      return <Chart it={it} a={a} />;
    case "pairs":
    case "stack":
      return (
        <div>
          <p className="wb-label">{it.label}</p>
          {Array.from({ length: it.rows }, (_, r) => (
            <div key={r} className={it.type === "pairs" ? "wb-pair" : "wb-stack"}>
              {it.cols.map((c, i) => <Field key={c} id={`${it.id}_${r + 1}_${i}`} label={`${c} (${r + 1})`} a={a} set={set} rows={it.type === "pairs" && i === 1 ? 2 : 1} />)}
            </div>
          ))}
        </div>
      );
    case "ifthen":
      return (
        <div>
          <p className="wb-label">{it.label}</p>
          {Array.from({ length: it.rows }, (_, r) => (
            <div key={r} className="wb-ifthen">
              <Field id={`${it.id}_${r + 1}_if`} label={`If (${r + 1})`} a={a} set={set} />
              <Field id={`${it.id}_${r + 1}_then`} label="then I will" a={a} set={set} />
            </div>
          ))}
        </div>
      );
    case "list":
      return (
        <div>
          <p className="wb-label">{it.label}</p>
          {Array.from({ length: it.rows }, (_, r) => {
            const tag = it.labels?.[r] ?? String.fromCharCode(65 + r);
            return (
              <div key={r} className={it.labels ? "wb-listrow wb-listrow-wide" : "wb-listrow"}><span className={it.labels ? "wb-mini wb-tag" : "wb-num"}>{tag}</span><Field id={`${it.id}_${r + 1}`} label={tag} a={a} set={set} hideLabel /></div>
            );
          })}
        </div>
      );
    case "sentence":
      return (
        <div className="wb-sentence">
          <p className="wb-label">{it.label}</p>
          {it.parts.map((w, i) => (
            <div key={w} className="wb-listrow wb-listrow-wide"><span className="title text-[22px]" style={{ color: "var(--color-gold)" }}>{w}</span><Field id={`${it.id}_${i}`} label={`${it.label}: ${w}`} a={a} set={set} hideLabel /></div>
          ))}
        </div>
      );
    case "traps":
      return (
        <ol className="wb-traps">
          {it.traps.map((t, i) => {
            const tick = `${it.id}_${i + 1}_tick`;
            return (
              <li key={t.name} className={a[tick] ? "on" : undefined}>
                <label className="wb-tick"><input type="checkbox" checked={a[tick] === true} onChange={(e) => set(tick, e.target.checked)} /> <span className="title text-[24px]">{t.name}</span></label>
                <p className="wb-trapwhy">{t.why} <span className="wb-test">Test:</span> {t.test}</p>
                <Field id={`${it.id}_${i + 1}_where`} label="Where it shows up" a={a} set={set} rows={2} />
              </li>
            );
          })}
        </ol>
      );
    case "grid":
      return <Grid it={it} a={a} set={set} />;
  }
}

function Chart({ it, a }: { it: Extract<WorkbookItem, { type: "chart" }>; a: Answers }) {
  const pts = [1, 2, 3].map((r) => ({ r, want: score(a[`${it.from}_${r}_1`]), rare: score(a[`${it.from}_${r}_2`]), what: String(a[`${it.from}_${r}_0`] ?? "") }))
    .filter((p) => p.want && p.rare);
  const S = 300, P = 40, cell = S / 5;
  const x = (v: number) => P + (v - 0.5) * cell, y = (v: number) => P + S - (v - 0.5) * cell;
  const q = it.quadrants;
  return (
    <figure className="wb-chart">
      <p className="wb-label">{it.label}</p>
      <svg viewBox={`0 0 ${S + P + 12} ${S + P + 36}`} role="img" aria-label={`Chart of ${pts.length} scored items by Want and Rarity`}>
        <rect x={P} y={P} width={S / 2} height={S / 2} className="q" /><rect x={P + S / 2} y={P} width={S / 2} height={S / 2} className="q q-top" />
        <rect x={P} y={P + S / 2} width={S / 2} height={S / 2} className="q" /><rect x={P + S / 2} y={P + S / 2} width={S / 2} height={S / 2} className="q" />
        <rect x={P} y={P} width={S} height={S} className="frame" />
        <text x={P + S / 4} y={P + 22} className="ql">{q.tl}</text><text x={P + (3 * S) / 4} y={P + 22} className="ql ql-top">{q.tr}</text>
        <text x={P + S / 4} y={P + S - 12} className="ql">{q.bl}</text><text x={P + (3 * S) / 4} y={P + S - 12} className="ql">{q.br}</text>
        {[1, 2, 3, 4, 5].map((n) => <text key={`x${n}`} x={x(n)} y={P + S + 16} className="tick">{n}</text>)}
        {[1, 2, 3, 4, 5].map((n) => <text key={`y${n}`} x={P - 12} y={y(n) + 4} className="tick">{n}</text>)}
        <text x={P + S / 2} y={P + S + 32} className="axis">{it.x}</text>
        <text x={12} y={P + S / 2} className="axis" transform={`rotate(-90 12 ${P + S / 2})`}>{it.y}</text>
        {pts.map((p, i) => {
          const dx = (pts.slice(0, i).filter((o) => o.want === p.want && o.rare === p.rare).length) * 14;
          return <g key={p.r}><circle cx={x(p.rare!) + dx} cy={y(p.want!)} r={11} className="pt" /><text x={x(p.rare!) + dx} y={y(p.want!) + 4} className="ptn">{p.r}</text></g>;
        })}
      </svg>
      <figcaption className="wb-private">{pts.length ? "Each number moves as you change its scores. The aim is to move one of them up and to the right." : "Score an item on both Want and Rarity and it appears here."}</figcaption>
    </figure>
  );
}

function Grid({ it, a, set }: { it: Extract<WorkbookItem, { type: "grid" }>; a: Answers; set: (k: string, v: string | number) => void }) {
  const key = (r: string, c: string) => `${it.id}_${r.toLowerCase()}_${c.toLowerCase()}`;
  const filled = it.rows.every((r) => it.cols.every((c) => score(a[key(r, c)]) != null || a[key(r, c)] === "na"));
  const rowT = (r: string) => it.cols.reduce((t, c) => t + (score(a[key(r, c)]) ?? 0), 0);
  const colT = (c: string) => it.rows.reduce((t, r) => t + (score(a[key(r, c)]) ?? 0), 0);
  // Compare columns by their average over rated cells, so an N/A doesn't make a column look thin.
  const colN = (c: string) => it.rows.filter((r) => score(a[key(r, c)]) != null).length;
  const cols = it.cols.map((c) => ({ c, t: colT(c), avg: colN(c) ? colT(c) / colN(c) : 0 }));
  // Read the grid only once every cell is rated or marked N/A, and only across columns that got ratings,
  // so an untouched or not-applicable column never reads as "thinnest".
  const rated = cols.filter((x) => x.t > 0);
  const ready = filled && rated.length >= 2;
  const hi = ready ? rated.reduce((m, x) => (x.avg > m.avg ? x : m)) : null;
  const lo = ready ? rated.reduce((m, x) => (x.avg < m.avg ? x : m)) : null;
  return (
    <div className="wb-gridwrap">
      <table className="wb-grid">
        <caption className="sr-only">Rate each area 1 to 5 for each of the four Rs</caption>
        <thead><tr><th scope="col"><span className="sr-only">Area</span></th>{it.cols.map((c) => <th key={c} scope="col">{c}</th>)}<th scope="col">Total</th></tr></thead>
        <tbody>
          {it.rows.map((r) => (
            <tr key={r}>
              <th scope="row" className="title">{r}</th>
              {it.cols.map((c) => (
                <td key={c}>
                  <select aria-label={`${r}, ${c}`} value={a[key(r, c)] === "na" ? "na" : score(a[key(r, c)]) ?? ""} onChange={(e) => set(key(r, c), e.target.value === "na" ? "na" : e.target.value ? Number(e.target.value) : "")}>
                    <option value="">–</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    {it.allowNA && <option value="na">N/A</option>}
                  </select>
                </td>
              ))}
              <td className="wb-total">{rowT(r) || ""}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Total</th>{cols.map((x) => <td key={x.c} className="wb-total">{x.t || ""}</td>)}<td /></tr></tfoot>
      </table>
      {hi && lo && hi.c !== lo.c && <p className="wb-read">Building fastest in <strong>{hi.c}</strong>. Thinnest in <strong>{lo.c}</strong>.</p>}
    </div>
  );
}
