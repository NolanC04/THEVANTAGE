import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import Link from "next/link";
import type { Metadata } from "next";
import { currentCohort, seatsTaken } from "@/lib/content";
import { ActionForm } from "@/components/ActionForm";
import { CohortCalendar } from "@/components/CohortCalendar";
import { calendarEntries, monthsAhead } from "@/lib/cohort-calendar";
import lineupsJson from "@/content/aapex/lineups.json";
import bookletsJson from "@/content/aapex/booklets.json";

export const metadata: Metadata = { title: "Launchpad Cohorts", description: "Building community from better perspective. Three weeks, live, in a group." };
export const dynamic = "force-dynamic";

const P = "/images/paintings/";
const LINEUPS = (lineupsJson as { lineups: { n: number; name: string; hook: string; modules: number[] }[] }).lineups;
const TITLES = new Map((bookletsJson as { booklets: { n: number; title: string }[] }).booklets.map((b) => [b.n, b.title]));
const fmt = (d: string | null) => (d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : null);

export default async function LaunchpadPage() {
  const cohort = await currentCohort();
  const taken = cohort ? await seatsTaken(cohort.id) : 0;
  const left = cohort ? Math.max(cohort.seats - taken, 0) : 0;
  const entries = await calendarEntries();
  return (
    <>
      <section className="relative min-h-[100svh] md:min-h-[860px] flex flex-col overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-img absolute inset-0 w-full h-full object-cover" src={P + "hands-cupped-warm-glow.jpg"} alt="Oil painting of several hands cupped together around a warm light" />
        <div className="scrim" />
        <div className="hero-copy wrap relative mt-auto pb-16 md:pb-28 flex flex-wrap items-end justify-between gap-10">
          <div>
            <p className="eyebrow">Launchpad Cohorts · Three weeks · Up to 30 seats</p>
            <h1 className="display mt-6">Building community from better perspective.</h1>
          </div>
          <div>
            <p className="title text-[48px] font-light m-0">{usd((await prices()).cohort)}</p>
            <p className="mt-2 text-[15px]" style={{ color: "var(--color-muted)" }}>
              Founding members {usd((await prices()).cohort_founding)} · Starts {fmt(cohort?.starts_on ?? null) ?? <span className="bracket">[date]</span>}
            </p>
            {cohort && <p className="mt-1 text-[14px]" style={{ color: "var(--color-dim)" }}>{left} of {cohort.seats} seats open</p>}
            <a className="btn-gold mt-6" href="#apply">Apply for a seat</a>
          </div>
        </div>
      </section>

      <section aria-labelledby="arc" className="wrap section">
        <h2 id="arc" className="h2">Three weeks, one lineup</h2>
        <p className="body mt-6 max-w-[40rem]">Each Launchpad Cohort walks through one of the eight AAPEX lineups, three modules, as a group. AAPEX is the program on the floor now; other programs join as they&apos;re developed.</p>
        <ol className="grid gap-10 mt-16 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))" }}>
          {[
            ["Week 1", "First module", "Take stock: the lesson, the scenarios and your first practice, worked through together."],
            ["Week 2", "Second module", "Put it to use between sessions, then bring back what happened."],
            ["Week 3", "Third module", "Join the three into one standard you keep, and seal it in your Almanac."],
          ].map(([w, t, d]) => (
            <li key={w} className="rule-top pt-8">
              <p className="eyebrow">{w}</p>
              <p className="title text-[32px] mt-4 mb-0">{t}</p>
              <p className="body mt-3 text-[16px]">{d}</p>
            </li>
          ))}
        </ol>
        <div className="rule-top mt-16 pt-8 max-w-[40rem]">
          <p className="eyebrow">For workplaces and groups</p>
          <p className="title text-[32px] mt-4 mb-0">Buy a cohort for your people</p>
          <p className="body mt-3 text-[16px]">A service and a product: we run the three weeks for your group, and each person keeps the program materials and their private Almanac.</p>
          <Link className="btn-line mt-6" href="/organizations#contact">Ask about a group cohort</Link>
        </div>
        <p className="mt-16 text-[16px]" style={{ color: "var(--color-muted)" }}>
          Not sure yet? Join a free 30-minute info session, {fmt(cohort?.info_session_on ?? null) ?? <span className="bracket">[next date]</span>}. <a href="#apply">Save a spot</a>
        </p>
      </section>

      <section aria-labelledby="lineups" className="wrap section" style={{ paddingTop: 0 }}>
        <h2 id="lineups" className="h2">Choose from eight lineups</h2>
        <p className="body mt-6 max-w-[36rem]">What a Launchpad Cohort works through together. Have a code from your facilitator? <Link href="/cohort/join">Enter it here</Link>.</p>
        <ol className="list-none p-0 mt-12 grid gap-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))" }}>
          {LINEUPS.map((l) => (
            <li key={l.n} className="rule-top pt-8">
              <p className="eyebrow">Lineup {l.n}</p>
              <h3 className="title text-[28px] mt-4 mb-0">{l.name}</h3>
              <p className="body mt-3 text-[16px]">{l.hook}</p>
              <ol className="list-none p-0 mt-4 mb-0">
                {l.modules.map((n) => <li key={n} className="py-1.5">{String(n).padStart(2, "0")} · {TITLES.get(n) ?? `Module ${n}`}</li>)}
              </ol>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="when-h" className="wrap section" style={{ paddingTop: 0 }}>
        <div className="grid md:grid-cols-[1fr_2.2fr] gap-10 md:gap-16 items-start">
          <div className="flex flex-col gap-5">
            <h2 id="when-h" className="h2-sm m-0">When you can join</h2>
            <p className="body m-0">Launchpad Cohort starts for the next twelve months, marked military or civilian. Military dates are for service members and veterans only.</p>
            <div className="p-6 flex flex-col gap-2.5" style={{ background: "#0B2E1F", color: "#F2EEE3" }}>
              <span className="label text-[22px] tracking-[.05em]">Military and veterans: free</span>
              <span className="text-[17px] leading-[1.5]" style={{ color: "#D9D3C2" }}>Serving, Guard and Reserve, and veterans join their own facilitated Launchpad Cohorts at no cost.</span>
              <Link href="/airman/apply" className="label text-[18px]" style={{ color: "#C8A97E" }}>Apply for a free seat →</Link>
            </div>
          </div>
          <CohortCalendar months={monthsAhead()} entries={entries} />
        </div>
      </section>

      <section id="apply" aria-labelledby="apply-h" style={{ background: "var(--color-surface)" }}>
        <div className="wrap section grid md:grid-cols-[1fr_1.3fr] gap-16">
          <div>
            <h2 id="apply-h" className="h2">Apply in five minutes</h2>
            <p className="body mt-6 max-w-[26rem]">An answer within a week, and no sales call. If it isn&apos;t the right time, we&apos;ll tell you what is.</p>
          </div>
          <ActionForm
            endpoint="/api/cohort/apply"
            columns={2}
            submit="Send application"
            success="Application received. You'll have an answer within a week."
            fields={[
              { name: "full_name", label: "Full name", autoComplete: "name" },
              { name: "email", label: "Email", type: "email", autoComplete: "email" },
              { name: "service", label: "Service status", type: "select", options: ["Choose one", "Active duty", "Guard / Reserve", "Civilian"] },
              { name: "where_now", label: "Where you are now", type: "select", options: ["Separating from the military within a year", "Veteran", "Civilian, building something", "Between chapters"] },
              { name: "intends_to_build", label: "What you intend to build", type: "textarea" },
              { name: "news", label: "Email me the newsletter and updates", type: "select", options: ["No", "Yes"] },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="faq" className="wrap section max-w-[920px]">
        <h2 id="faq" className="h2-sm">Questions</h2>
        <div className="mt-10">
          {[
            ["Is this therapy or coaching?", <>Neither. It&apos;s a structured education program, and we refer you to the right support if you need it.</>],
            ["What if I miss a session?", <>Recordings post within a day. Certification requires <span className="bracket">[attendance standard]</span>.</>],
            ["What's the refund policy?", <span key="r" className="bracket">[Refund policy]</span>],
          ].map(([q, a]) => (
            <details key={String(q)} className="rule-top py-6">
              <summary className="title text-[24px]">{q}</summary>
              <p className="body mt-4 mb-0">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-[14px]" style={{ color: "var(--color-dim)" }}>Already applied and accepted? <Link href="/account">Reserve your seat from your account</Link>.</p>
      </section>
    </>
  );
}
