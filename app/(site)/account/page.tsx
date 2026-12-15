import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { hasPaidAccess, moduleGate } from "@/lib/access";
import { programBySlug, publishedPrograms, tracklist, purchasesOf, currentCohort, seatsTaken } from "@/lib/content";
import { store } from "@/lib/store";
import { phaseFor } from "@/lib/seed";
import type { AlmanacEntry, DomeRow, Module, Program } from "@/lib/types";
import { DomeCitadel } from "@/components/dome/DomeCitadel";
import { AlmanacSeals, type SealProgram } from "@/components/almanac/AlmanacSeals";
import { PostButton } from "@/components/PostButton";
import { salesOpen } from "@/lib/sales";
import { NotifyForm } from "@/components/NotifyForm";
import { memberFrameworkEntries } from "@/lib/frameworks/entries";
import { frameworkById } from "@/lib/frameworks/registry";
import { refresh, type ReadingRow } from "@/lib/almanac/service";
import { JOINT_MIN, type Enrollment } from "@/lib/almanac/completion";

export const metadata: Metadata = { title: "Your library", robots: { index: false } };
export const dynamic = "force-dynamic";

const TIER_LABEL = { free: "Begin (free)", library: "The Vantage Library", cohort: "The Vantage Cohort", military: "Military and veteran access" } as const;

export default async function Account() {
  const member = await currentMember();
  if (!member) redirect("/begin?next=/account");
  const db = store();
  const program = await programBySlug("aapex");
  const [intake, tracks, sealed, domeRow, purchases, cohort, frameworks] = await Promise.all([
    db.get("intake", { member_id: member.id }),
    // (feedback rows are read below, beside the sealed entries they follow)
    program ? tracklist(program.id) : Promise.resolve([]),
    // Almanac: only the signed-in member's own entries (RLS enforces the same on direct API access).
    db.list<AlmanacEntry>("almanac_entries", { member_id: member.id }),
    db.get<DomeRow>("dome", { member_id: member.id }),
    purchasesOf(member.id),
    currentCohort(),
    memberFrameworkEntries(member.id),
  ]);
  // The seal wall: every program in the catalogue (published or in preorder), each with its full module list.
  const [everyProgram, everyModule] = await Promise.all([db.list<Program>("programs", undefined, { column: "word" }), db.list<Module>("modules", undefined, { column: "number" })]);
  const sealPrograms: SealProgram[] = everyProgram
    .filter((pr) => pr.status === "published" || pr.preorder_open)
    .map((pr) => ({
      slug: pr.slug,
      word: pr.word,
      family: pr.family,
      state: pr.status === "published" ? ("out" as const) : ("preorder" as const),
      modules: everyModule.filter((m) => m.program_id === pr.id).map((m) => ({ number: m.number, title: m.title, open: pr.status === "published" && m.status === "published" && moduleGate(member, pr, m).open })),
      entries: sealed.filter((e) => e.program_slug === pr.slug).map((e) => ({ module_number: e.module_number, question: e.question, answer: e.answer, gene_reply: e.gene_reply, sealed_at: e.sealed_at })),
    }))
    .sort((a, b) => (a.slug === "aapex" ? -1 : b.slug === "aapex" ? 1 : b.entries.length - a.entries.length || a.word.localeCompare(b.word)));
  const totalModules = sealPrograms.reduce((n, p) => n + p.modules.length, 0);
  const totalSealed = sealPrograms.reduce((n, p) => n + new Set(p.entries.map((e) => e.module_number)).size, 0);
  // Every sealed module asks once for its after-check, measured against the baseline.
  const sent = await db.list<{ program_slug: string; module_number: number }>("feedback", { member_id: member.id });
  const feedbackDue = sealed.filter((e) => !sent.some((f) => f.program_slug === e.program_slug && f.module_number === e.module_number));
  const programs = await publishedPrograms();
  // The Almanac as readings: catch each unfinished program's reading up (idempotent), then list status only.
  // An unrevealed reading never leaves the server.
  const enrolled = await db.list<Enrollment>("enrollments", { member_id: member.id });
  for (const e of enrolled.filter((x) => !x.completed_at)) {
    const pr = programs.find((p) => p.slug === e.program_slug);
    if (pr) await refresh(member, pr).catch((err) => console.error("almanac catch-up", err));
  }
  const [walks, readings] = await Promise.all([
    db.list<Enrollment>("enrollments", { member_id: member.id }),
    db.list<ReadingRow>("almanac_readings", { member_id: member.id }),
  ]);
  const revealed = new Set(readings.filter((x) => x.revealed_at).map((x) => x.scope));
  const completedCount = walks.filter((w) => w.completed_at).length;
  const wordOf = (slug: string) => programs.find((p) => p.slug === slug)?.word ?? slug;
  const seats = cohort ? cohort.seats - (await seatsTaken(cohort.id)) : 0;
  const sealedSet = new Set(sealed.filter((s) => s.program_slug === "aapex").map((s) => s.module_number));
  const current = tracks.find((t) => !sealedSet.has(t.number) && program && moduleGate(member, program, t).open) ?? null;

  return (
    <div className="flex flex-wrap pt-[100px] md:pt-14">
      <aside className="flex-[1_1_220px] md:max-w-[280px] md:border-r border-[var(--color-rule-faint)] px-5 md:px-9 py-6 md:py-10">
        <nav aria-label="Library" className="flex md:flex-col flex-wrap gap-x-6 gap-y-1 text-[15px]">
          {[["#today", "Today"], ["/programs", "Programs"], ["#almanac", "My Almanac"], ["#dome", "The Dome"], ["/cohort", "Cohorts"], ["#membership", "Membership"]].map(([h, l]) => (
            <Link key={h} href={h} className="py-2.5 no-underline" style={{ color: "var(--color-muted)" }}>{l}</Link>
          ))}
        </nav>
        <p className="mt-10 text-[12px] tracking-[.24em] uppercase" style={{ color: "var(--color-dim)" }}>{member.email}</p>
        <form action="/api/auth/signout" method="post" className="mt-3">
          <button className="text-[13px] underline bg-transparent border-0 p-0 cursor-pointer" style={{ color: "var(--color-dim)" }}>Sign out</button>
        </form>
      </aside>

      <div className="flex-[999_1_640px] min-w-0">
        <section id="today" aria-labelledby="today-h" className="on-image relative min-h-[420px] md:min-h-[560px] flex items-end overflow-hidden" style={{ background: "#0d0b08" }}>
          {current?.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.cover_url} alt={current.cover_alt ?? ""} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 30%" }} />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(13,11,8,0) 35%, rgba(13,11,8,.95) 100%)" }} />
          <div className="relative px-5 md:px-[72px] pb-12 md:pb-16">
            {current ? (
              <>
                <p className="eyebrow">{phaseFor(current.number).label} · Module {current.number}</p>
                <h1 id="today-h" className="title font-light text-[clamp(40px,5vw,72px)] leading-none mt-5 mb-0 max-w-[16ch]">{current.title}</h1>
                <Link href={`/programs/aapex/${current.number}`} className="btn-gold mt-8">Continue</Link>
              </>
            ) : (
              <>
                <p className="eyebrow">Today</p>
                <h1 id="today-h" className="title font-light text-[clamp(36px,4vw,56px)] leading-tight mt-5 mb-0 max-w-[20ch]">
                  {hasPaidAccess(member) || member.verified_military ? "Every open module is sealed." : "Module 01 is yours. The rest opens with the Library."}
                </h1>
                <Link href={hasPaidAccess(member) || member.verified_military ? "/programs" : "/join"} className="btn-gold mt-8">
                  {hasPaidAccess(member) || member.verified_military ? "See all programs" : "Join the library"}
                </Link>
              </>
            )}
          </div>
        </section>

        {(!intake || feedbackDue.length > 0) && (
          <section aria-label="Feedback" className="sheet px-5 md:px-[72px] py-8" style={{ ["--fb-on" as string]: "var(--color-paper)" }}>
            <p className="sheet-label">Your part in the feedback loop</p>
            <ul className="mt-4 mb-0 p-0 list-none grid gap-2">
              {!intake && <li><Link href="/onboarding?next=/account" className="title text-[22px]">Start here: set your baseline (five minutes) →</Link></li>}
              {feedbackDue.slice(0, 4).map((e) => (
                <li key={`${e.program_slug}-${e.module_number}`}><Link href={`/programs/${e.program_slug}/${e.module_number}#feedback`} className="text-[17px]">How did {e.program_slug === "aapex" ? "AAPEX" : e.program_slug.toUpperCase()} module {String(e.module_number).padStart(2, "0")} land? Two minutes →</Link></li>
              ))}
            </ul>
          </section>
        )}

        <section id="almanac" aria-labelledby="alm-h" className="px-5 md:px-[72px] py-20 md:py-[120px]">
          <div className="rule-top pt-7 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="alm-h" className="h2-sm">My Almanac</h2>
            <p className="m-0 text-[14px]" style={{ color: "var(--color-muted)" }}>{totalSealed} of {totalModules} modules sealed across {sealPrograms.length} programs</p>
          </div>
          {walks.length > 0 && (
            <ul className="mt-10 p-0 list-none">
              {walks.map((w) => {
                const shelf = sealPrograms.find((x) => x.slug === w.program_slug);
                const open = revealed.has(w.program_slug);
                return (
                  <li key={w.program_slug} className="rule-top py-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="eyebrow text-[11px]">{wordOf(w.program_slug)} · {w.mode === "cohort" ? "with your cohort" : "self-paced"}</p>
                      <p className="title text-[24px] mt-2 mb-0">{open ? "Your reading is ready." : "Being written as you work."}</p>
                      {!open && (
                        <p className="mt-1 mb-0 text-[14px]" style={{ color: "var(--color-muted)" }}>
                          {w.mode === "cohort" ? "Opens when your cohort graduates." : `Opens when you finish the program${shelf ? ` · ${new Set(shelf.entries.map((e) => e.module_number)).size} of ${shelf.modules.length} sealed` : ""}.`}
                        </p>
                      )}
                    </div>
                    {open && <Link className="btn-gold" href={`/account/almanac/${w.program_slug}`}>Open your reading</Link>}
                  </li>
                );
              })}
              <li className="rule-top py-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="eyebrow text-[11px]">Joint Almanac · every program, read together</p>
                  <p className="title text-[24px] mt-2 mb-0">{revealed.has("joint") ? `Across ${completedCount} programs.` : "Opens with your second finished program."}</p>
                </div>
                {revealed.has("joint") && completedCount >= JOINT_MIN && <Link className="btn-gold" href="/account/almanac/joint">Open your joint reading</Link>}
              </li>
            </ul>
          )}
          <AlmanacSeals programs={sealPrograms} />
          {frameworks.length > 0 && (
            <div className="mt-14">
              <p className="eyebrow">Catalyst studies you&apos;ve worked</p>
              <ol className="mt-4 p-0 list-none">
                {frameworks.map((e) => {
                  const f = frameworkById(e.framework_id);
                  if (!f) return null;
                  const href = e.module_number ? `/programs/aapex/${e.module_number}#${f.id}` : `/library/frameworks/${f.id}`;
                  return (
                    <li key={e.framework_id} className="rule-top py-6">
                      <p className="eyebrow text-[11px]">{e.module_number ? `Module ${e.module_number} · ` : ""}saved {new Date(e.saved_at).toLocaleDateString()}</p>
                      <p className="title text-[22px] mt-3 mb-0"><Link href={href} className="no-underline" style={{ color: "var(--color-text)" }}>{f.title}</Link></p>
                      {e.summary && <p className="body mt-2 mb-0 text-[15px]">{e.summary}</p>}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
          <p className="mt-8 text-[13px]" style={{ color: "var(--color-dim)" }}>Your Almanac is private. No one else can read it.</p>
        </section>

        <section id="dome" aria-labelledby="dome-h" className="px-5 md:px-[72px] pb-20 md:pb-[120px]">
          <div className="sheet p-6 md:p-10 border border-[var(--color-ink)]">
            <p className="sheet-label">Your citadel</p>
            <h2 id="dome-h" className="h2-sm mt-3">The Dome</h2>
            <p className="mt-3 mb-0 max-w-[44rem]">Circumstance above, structure below, meaning within. The Dome is what you were given; the Citadel beneath it is what you build; the meaning inside is what you make of both. Four cornerstones are laid first, the keystone holds the arch, and the capstone is set last. Select any part to see what it means and what you&apos;ve laid there.</p>
            <DomeCitadel initial={{ given: domeRow?.given ?? [], chosen: domeRow?.chosen ?? [], cornerstones: domeRow?.cornerstones ?? [], keystone: domeRow?.keystone ?? null, capstone: domeRow?.capstone ?? null }} />
            <p className="mt-8 mb-0 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>{intake ? <>Your baseline profile is saved. <Link href="/onboarding?next=/account%23dome">Update your profile</Link></> : <>Next: <Link href="/onboarding?next=/account%23dome">set your baseline</Link>, five minutes, so every module can show what moved.</>}</p>
          </div>
        </section>

        <section id="membership" aria-labelledby="mem-h" className="px-5 md:px-[72px] pb-20 md:pb-[120px]">
          <div className="rule-top pt-7"><h2 id="mem-h" className="h2-sm">Membership</h2></div>
          <dl className="mt-8 grid md:grid-cols-[220px_1fr] gap-x-8 gap-y-4 text-[15px]">
            <dt style={{ color: "var(--color-dim)" }}>Tier</dt>
            <dd className="m-0">{TIER_LABEL[member.tier]}{member.subscription_status && member.tier === "library" ? ` · ${member.subscription_status}` : ""}</dd>
            <dt style={{ color: "var(--color-dim)" }}>Service verification</dt>
            <dd className="m-0">
              {member.verification_type ? `Verified (${member.verification_type.replace("_", " ")})` : <Link href="/military">Not verified · verify for free AAPEX</Link>}
            </dd>
          </dl>
          <div className="flex flex-wrap gap-6 mt-10">
            {!hasPaidAccess(member) && (salesOpen("library") ? <PostButton endpoint="/api/checkout" body={{ plan: "library" }} label="Join the library, $29 a month" /> : <NotifyForm offer="library" email={member.email} />)}
            {member.stripe_customer_id && <PostButton endpoint="/api/billing/portal" label="Manage billing" variant="line" />}
          </div>
          {cohort && member.tier !== "cohort" && (
            <div className="mt-12">
              <p className="eyebrow">An invitation from your Almanac</p>
              <p className="title text-[28px] mt-3 mb-2">Do the hard modules live, with people.</p>
              <p className="text-[14px] mb-6" style={{ color: "var(--color-muted)" }}>{seats} of {cohort.seats} seats open. Accepted applicants reserve here.</p>
              <div className="flex flex-wrap gap-6">
                {salesOpen("cohort") ? <PostButton endpoint="/api/checkout" body={{ plan: "cohort" }} label="Reserve a seat, $1,200" variant="line" /> : <NotifyForm offer="cohort" email={member.email} />}
                {salesOpen("cohort_founding") && <PostButton endpoint="/api/checkout" body={{ plan: "cohort_founding" }} label="Founding member, $900" variant="line" />}
              </div>
            </div>
          )}
          {purchases.length > 0 && (
            <>
              <h3 className="eyebrow mt-14">Purchases</h3>
              <ul className="mt-4 p-0 list-none text-[15px]">
                {purchases.map((p) => (
                  <li key={p.id} className="rule-top py-3 flex justify-between gap-4">
                    <span>{p.kind === "library" ? "The Vantage Library" : "The Vantage Cohort"}{p.status === "refunded" ? " · refunded" : ""}</span>
                    <span style={{ color: "var(--color-dim)" }}>{p.amount_cents != null ? `$${(p.amount_cents / 100).toFixed(2)}` : ""} · {new Date(p.created_at).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
