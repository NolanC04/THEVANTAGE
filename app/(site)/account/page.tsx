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
  const [tracks, sealed, domeRow, purchases, cohort, frameworks] = await Promise.all([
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
  const totalModules = shelves.reduce((n, s) => n + s.mods.length, 0);
  const totalSealed = shelves.reduce((n, s) => n + s.done.size, 0);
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
        <section id="today" aria-labelledby="today-h" className="relative min-h-[420px] md:min-h-[560px] flex items-end overflow-hidden">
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

        <section id="almanac" aria-labelledby="alm-h" className="px-5 md:px-[72px] py-20 md:py-[120px]">
          <div className="rule-top pt-7 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="alm-h" className="h2-sm">My Almanac</h2>
            <p className="m-0 text-[14px]" style={{ color: "var(--color-muted)" }}>{totalSealed} of {totalModules} modules sealed{shelves.length > 1 ? ` across ${shelves.length} programs` : ""}</p>
          </div>
          {walks.length > 0 && (
            <ul className="mt-10 p-0 list-none">
              {walks.map((w) => {
                const shelf = shelves.find((x) => x.program.slug === w.program_slug);
                const open = revealed.has(w.program_slug);
                return (
                  <li key={w.program_slug} className="rule-top py-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="eyebrow text-[11px]">{wordOf(w.program_slug)} · {w.mode === "cohort" ? "with your cohort" : "self-paced"}</p>
                      <p className="title text-[24px] mt-2 mb-0">{open ? "Your reading is ready." : "Being written as you work."}</p>
                      {!open && (
                        <p className="mt-1 mb-0 text-[14px]" style={{ color: "var(--color-muted)" }}>
                          {w.mode === "cohort" ? "Opens when your cohort graduates." : `Opens when you finish the program${shelf ? ` · ${shelf.done.size} of ${shelf.mods.length} sealed` : ""}.`}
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
          {shelves.map(({ program: pr, mods, done, next }) => (
            <div key={pr.id} className="mt-10">
              {shelves.length > 1 && (
                <p className="eyebrow flex flex-wrap justify-between gap-3">
                  <span>{pr.word}</span>
                  <span style={{ color: "var(--color-muted)" }}>{done.size} of {mods.length}</span>
                </p>
              )}
              <div className="grid gap-3 mt-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(120px, 30%), 1fr))" }}>
                {mods.map((t) =>
                  done.has(t.number) && t.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={t.id} src={t.cover_url} alt={`${pr.word} module ${t.number} sealed`} className="aspect-[4/3] w-full object-cover" />
                  ) : done.has(t.number) ? (
                    <div key={t.id} className="aspect-[4/3] flex items-center justify-center title text-[28px]" style={{ background: "var(--color-surface)", color: "var(--color-gold)" }}>I</div>
                  ) : next?.number === t.number ? (
                    <Link key={t.id} href={`/programs/${pr.slug}/${t.number}`} className="aspect-[4/3] flex items-center justify-center border border-[var(--color-gold)] text-[12px] tracking-[.2em] no-underline" style={{ color: "var(--color-gold)" }}>{t.number} · NOW</Link>
                  ) : (
                    <div key={t.id} className="aspect-[4/3] flex items-center justify-center border border-[var(--color-rule)] text-[13px]" style={{ color: "var(--color-dim)" }}>{t.number}</div>
                  ),
                )}
              </div>
            </div>
          ))}
          {sealed.length > 0 && (
            <ol className="mt-14 p-0 list-none">
              {sealed.sort((a, b) => a.program_slug.localeCompare(b.program_slug) || a.module_number - b.module_number).map((s) => (
                <li key={s.id} className="rule-top py-6">
                  <p className="eyebrow text-[11px]">{shelves.length > 1 ? `${wordOf(s.program_slug)} · ` : ""}Module {s.module_number} · sealed {new Date(s.sealed_at).toLocaleDateString()}</p>
                  <p className="title text-[22px] mt-3 mb-0">{s.question}</p>
                  <p className="body mt-2 mb-0 text-[15px]">{s.answer}</p>
                  <p className="mt-3 mb-0 pl-4 border-l border-[var(--color-gold)] text-[15px]">{s.gene_reply}</p>
                </li>
              ))}
            </ol>
          )}
          {frameworks.length > 0 && (
            <div className="mt-14">
              <p className="eyebrow">Frameworks you&apos;ve worked</p>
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
          <div className="rule-top pt-7"><h2 id="dome-h" className="h2-sm">The Dome</h2></div>
          <DomeEditor given={domeRow?.given ?? []} chosen={domeRow?.chosen ?? []} />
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
