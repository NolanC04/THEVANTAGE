import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { hasPaidAccess, moduleGate } from "@/lib/access";
import { programBySlug, publishedPrograms, tracklist, purchasesOf, currentCohort, seatsTaken } from "@/lib/content";
import { store } from "@/lib/store";
import { phaseFor } from "@/lib/seed";
import type { AlmanacEntry, DomeRow } from "@/lib/types";
import { DomeEditor } from "@/components/DomeEditor";
import { PostButton } from "@/components/PostButton";
import { memberFrameworkEntries } from "@/lib/frameworks/entries";
import { frameworkById } from "@/lib/frameworks/registry";

export const metadata: Metadata = { title: "Your library", robots: { index: false } };
export const dynamic = "force-dynamic";

const TIER_LABEL = { free: "Begin (free)", library: "The Vantage Library", cohort: "The Vantage Cohort", military: "Military and veteran access" } as const;

export default async function Account({ searchParams }: { searchParams: Promise<{ binder?: string }> }) {
  const { binder } = await searchParams;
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
  // The Almanac grows with what Studiolo publishes: one shelf per published program, sized by its published module count.
  // A program appears once the member can open one of its modules or has sealed one; AAPEX (the flagship) always appears.
  const programs = await publishedPrograms();
  const shelves = (
    await Promise.all(
      programs.map(async (pr) => {
        const mods = pr.slug === "aapex" ? tracks : await tracklist(pr.id);
        const done = new Set(sealed.filter((s) => s.program_slug === pr.slug).map((s) => s.module_number));
        const next = mods.find((t) => !done.has(t.number) && moduleGate(member, pr, t).open) ?? null;
        const show = mods.length > 0 && (pr.slug === "aapex" || done.size > 0 || next !== null);
        return show ? { program: pr, mods, done, next } : null;
      }),
    )
  ).filter((x) => x !== null).sort((a, b) => (a.program.slug === "aapex" ? -1 : b.program.slug === "aapex" ? 1 : 0));
    const totalModules = shelves.reduce((n, s) => n + s.mods.length, 0);
  const totalSealed = shelves.reduce((n, s) => n + s.done.size, 0);
  // Every sealed module asks once for its after-check, measured against the baseline.
  const sent = await db.list<{ program_slug: string; module_number: number }>("feedback", { member_id: member.id });
  const feedbackDue = sealed.filter((e) => !sent.some((f) => f.program_slug === e.program_slug && f.module_number === e.module_number));
  const seats = cohort ? cohort.seats - (await seatsTaken(cohort.id)) : 0;
  const sealedSet = new Set(sealed.filter((s) => s.program_slug === "aapex").map((s) => s.module_number));
  const current = tracks.find((t) => !sealedSet.has(t.number) && program && moduleGate(member, program, t).open) ?? null;

  return (
    <div className="flex flex-wrap pt-[100px] md:pt-[120px]">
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
            <p className="m-0 text-[14px]" style={{ color: "var(--color-muted)" }}>{totalSealed} of {totalModules} entries sealed{shelves.length > 1 ? ` across ${shelves.length} programs` : ""}</p>
          </div>
          {(() => {
            // The binder: one kraft tab per program shelf; the open tab shows its entries and its reading.
            const open = shelves.find((x) => x.program.slug === binder) ?? shelves[0];
            if (!open) return null;
            const { program: pr, mods, done, next } = open;
            const entryFor = (n: number) => sealed.find((e) => e.program_slug === pr.slug && e.module_number === n);
            const finished = mods.length > 0 && done.size === mods.length;
            return (
              <div className="mt-10">
                <nav aria-label="Almanac programs" className="flex gap-1.5 overflow-x-auto pl-4 md:pl-6">
                  {shelves.map((x) => (
                    <Link key={x.program.id} href={`/account?binder=${x.program.slug}#almanac`} className="binder-tab" aria-current={x.program.slug === pr.slug ? "page" : undefined}>
                      {x.program.word} · {x.done.size}/{x.mods.length}
                    </Link>
                  ))}
                </nav>
                <div className="p-3 md:p-6 border border-[var(--color-ink)]" style={{ background: "var(--color-kraft)" }}>
                  <div className="sheet grid lg:grid-cols-[1.35fr_1fr] border border-[var(--color-ink)]">
                    <div className="p-6 md:p-8 lg:border-r border-[var(--color-ink)]">
                      <p className="sheet-label">{pr.word} · Entries</p>
                      <ol className="mt-5 p-0 list-none">
                        {mods.map((t) => {
                          const e = entryFor(t.number);
                          const now = !e && next?.number === t.number;
                          const row = (
                            <span className="grid grid-cols-[40px_1fr_auto] gap-3 items-center py-3.5">
                              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink-muted)" }}>{String(t.number).padStart(2, "0")}</span>
                              <span className="title text-[20px]" style={{ color: e || now ? "var(--color-ink)" : "var(--color-ink-muted)" }}>{t.title}</span>
                              {e ? <span className="stamp" style={{ color: "var(--color-field)" }}>Sealed</span>
                                : now ? <span className="stamp" style={{ color: "var(--color-ink)" }}>Now</span>
                                : <span className="stamp" style={{ color: "var(--color-ink-muted)", borderColor: "transparent" }}>Not yet</span>}
                            </span>
                          );
                          return (
                            <li key={t.id} className="sheet-rule-faint">
                              {e ? (
                                <details>
                                  <summary>{row}</summary>
                                  <div className="inset mb-5 ml-[52px]">
                                    <p className="sheet-label">Sealed {new Date(e.sealed_at).toLocaleDateString()}</p>
                                    <p className="title text-[20px] mt-2 mb-0">{e.question}</p>
                                    <p className="body mt-2 mb-0 text-[15px]">{e.answer}</p>
                                    <p className="mt-3 mb-0 pl-4 border-l border-[var(--color-ink)] text-[15px]">{e.gene_reply}</p>
                                  </div>
                                </details>
                              ) : now ? (
                                <Link href={`/programs/${pr.slug}/${t.number}`} className="block no-underline">{row}</Link>
                              ) : (
                                row
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                    <div className="p-6 md:p-8 flex flex-col gap-5 lg:sticky lg:top-6 self-start w-full box-border">
                      <p className="sheet-label">Your reading</p>
                      <div className="min-h-[320px] border border-[var(--color-ink)] flex flex-col items-center justify-center gap-3 p-8 text-center" style={{ background: "repeating-linear-gradient(0deg, var(--color-paper-2) 0 31px, var(--color-ink-rule) 31px 32px)", boxShadow: "inset 0 1px 0 rgba(31,42,58,.12)" }}>
                        <svg width="40" height="40" viewBox="0 0 44 44" aria-hidden="true"><rect x="10" y="20" width="24" height="18" fill="none" stroke="currentColor" strokeWidth="2" /><path d={finished ? "M15 20 V14 a7 7 0 0 1 14 0" : "M15 20 V14 a7 7 0 0 1 14 0 V20"} fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                        <p className="title text-[22px] m-0">{finished ? `Every ${pr.word} entry is sealed.` : `Sealed until you finish ${pr.word}.`}</p>
                        <p className="m-0 text-[15px]" style={{ color: "var(--color-ink-muted)" }}>{done.size} of {mods.length} entries written.</p>
                      </div>
                      <p className="m-0 text-[14px]" style={{ color: "var(--color-ink-muted)" }}>No points, streaks or scores. The binder fills as you do the work.</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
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
            <p className="sheet-label">Profile exercise</p>
            <h2 id="dome-h" className="h2-sm mt-3">The Dome</h2>
            <p className="mt-3 mb-0 max-w-[40rem]">Two lists that frame everything else: the circumstances you were handed, and the vision you chose. Your programs read against them, and you can come back and redraw either side.</p>
            <DomeEditor given={domeRow?.given ?? []} chosen={domeRow?.chosen ?? []} />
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
            {!hasPaidAccess(member) && <PostButton endpoint="/api/checkout" body={{ plan: "library" }} label="Join the library, $29 a month" />}
            {member.stripe_customer_id && <PostButton endpoint="/api/billing/portal" label="Manage billing" variant="line" />}
          </div>
          {cohort && member.tier !== "cohort" && (
            <div className="mt-12">
              <p className="eyebrow">An invitation from your Almanac</p>
              <p className="title text-[28px] mt-3 mb-2">Do the hard modules live, with people.</p>
              <p className="text-[14px] mb-6" style={{ color: "var(--color-muted)" }}>{seats} of {cohort.seats} seats open. Accepted applicants reserve here.</p>
              <div className="flex flex-wrap gap-6">
                <PostButton endpoint="/api/checkout" body={{ plan: "cohort" }} label="Reserve a seat, $1,200" variant="line" />
                <PostButton endpoint="/api/checkout" body={{ plan: "cohort_founding" }} label="Founding member, $900" variant="line" />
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
