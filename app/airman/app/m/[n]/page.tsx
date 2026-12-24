import Link from "next/link";
import { notFound } from "next/navigation";
import { currentProfile, isAdmin } from "@/lib/airman/auth";
import { moduleRow, canRead, ensureEntry } from "@/lib/airman/data";
import { store } from "@/lib/airman/store";
import { buildSlides, visibleSlides } from "@/lib/airman/slides";
import { code, phaseOf, sessionOf, LEARNER_FIELDS, type ModuleContent } from "@/lib/airman/program";
import { Player } from "./Player";
import { FrameworkShelf } from "@/components/frameworks/FrameworkCard";
import { frameworksForModule } from "@/lib/frameworks/registry";
import { airmanSaved } from "@/lib/frameworks/entries";
import { ShiftForm } from "@/components/feedback/ShiftForm";
import { Booklet } from "@/components/airman/Booklet";
import { ModuleVideo } from "@/components/ModuleVideo";

export default async function ModulePage({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 1 || n > 24) notFound();
  const p = (await currentProfile())!;
  const practiceFw = frameworksForModule(n, isAdmin(p));
  const savedFw = practiceFw.length ? await airmanSaved(p.id) : {};
  const m = await moduleRow(n);
  if (!m) notFound();
  if (!(await canRead(p, n)))
    return (
      <main className="page">
        <p className="k">{code(n)} · LOCKED</p>
        <h1 style={{ fontSize: 22 }}>This module opens in class.</h1>
        <p>Your facilitator opens modules for the class. Join with the class code when the session starts.</p>
        <Link className="btn" href="/airman/app/join">Join class</Link>
      </main>
    );
  const entry = await ensureEntry(p.id, n);
  const learner = Object.fromEntries(LEARNER_FIELDS.filter((k) => m.content[k] != null).map((k) => [k, m.content[k]])) as ModuleContent;
  // A dilemma's tension is the reveal: it reaches the learner only after they've committed to that dilemma.
  const committed = new Set((entry.dilemmas ?? []).map((d) => d.i));
  if (learner.dilemmas) learner.dilemmas = learner.dilemmas.map((d, k) => (committed.has(k) ? d : { ...d, tension: undefined as unknown as string }));
  const law = m.closing_law_id ? await store().get<{ text: string; approved: boolean }>("closing_laws", { id: m.closing_law_id }) : null;
  // Only the separately approved Closing Law may be displayed in the learner booklet.
  if (n === 1 && learner.booklet) learner.booklet = { ...learner.booklet, closing_law: law?.approved ? law.text : undefined };
  const slides = visibleSlides(buildSlides(n, learner), Boolean(entry.bridge_at));
  const finished = Boolean(entry.check_answers || entry.sealed_at);
  const sentFeedback = finished ? await store().get("feedback", { user_id: p.id, module_number: n }) : null;
  const player = (
    <Player
      n={n}
      code={code(n)}
      image={m.image_url}
      phase={phaseOf(n).emblem}
      session={sessionOf(n)}
      slides={slides}
      content={learner}
      entry={{ bridge: entry.bridge, bridge_at: entry.bridge_at, remix: entry.remix, quick_check: entry.quick_check, gene: entry.gene, sealed_at: entry.sealed_at, shared: entry.shared, dilemmas: (entry.dilemmas ?? []).map(({ i, choice, why }) => ({ i, choice, why })), check_answers: entry.check_answers?.answers ?? null, framework_data: entry.framework_data ?? null }}
      closingLaw={law?.approved ? law.text : null}
      practice={<FrameworkShelf frameworks={practiceFw} admin={isAdmin(p)} eyebrowClass="k" title="PRACTICE · ON YOUR OWN" saved={savedFw} save={{ endpoint: "/api/airman/frameworks/save", moduleNumber: n }} />}
    />
  );
  const booklet = n !== 1 && learner.booklet ? <Booklet code={code(n)} title={learner.title ?? m.content.title ?? code(n)} booklet={learner.booklet} /> : null;
  const video = n === 1 && !learner.video ? null : (
    <section className="page" style={{ paddingTop: 0, paddingBottom: 0 }}>
      <ModuleVideo video={learner.video} poster={m.image_url} code={code(n)} tone="paper" />
    </section>
  );
  if (!finished) return (<>{player}{video}{booklet}</>);
  return (
    <>
      {player}
      {video}
      {booklet}
      <section id="feedback" className="page" aria-labelledby="fb-h" style={{ ["--fb-on" as string]: "var(--color-bg, #f4efe4)", ["--fb-inset" as string]: "rgba(31,58,44,.07)" }}>
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <span className="k">AFTER {code(n)} · TWO MINUTES</span>
          <h2 id="fb-h" style={{ fontSize: 20, margin: 0 }}>How did this module land?</h2>
          {sentFeedback ? (
            <p className="help" style={{ margin: 0 }}>Sent. Thank you; it shapes the next version of this module.</p>
          ) : (
            <>
              <p className="help" style={{ margin: 0 }}>The same five statements as your baseline, so the shift shows. Group numbers only, never with your name.</p>
              <ShiftForm endpoint="/api/airman/feedback" mode="after" extra={{ module: n }} done="Sent. Thank you; it shapes the next version of this module." />
            </>
          )}
        </div>
      </section>
    </>
  );
}
