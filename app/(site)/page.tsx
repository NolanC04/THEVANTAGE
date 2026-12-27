import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import { Gap } from "@/components/Gap";
import Link from "next/link";
import lineupsJson from "@/content/aapex/lineups.json";
import { currentCohort } from "@/lib/content";
import { Lockup } from "@/components/brand/Brand";
import { CohortCalendar } from "@/components/CohortCalendar";
import { WORKS } from "./shelf/works";
import { calendarEntries, monthsAhead } from "@/lib/cohort-calendar";

export const dynamic = "force-dynamic";

const P = "/images/paintings/";
const C = "/images/covers/";
const COVERS = ["IDENTITY", "VALUES", "CHARACTER", "EVOLUTION", "CRAFT"];
const LINEUPS = (lineupsJson as { lineups: { n: number; name: string }[] }).lineups.slice(0, 3);

const mono = "mono text-[13px] tracking-[.12em] m-0";
const fmt = (d: string | null | undefined) => (d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }).toUpperCase() : null);

export default async function Home() {
  const cohort = await currentCohort();
  const starts = fmt(cohort?.starts_on);
  const entries = await calendarEntries();
  return (
    <div style={{ color: "#001F11" }}>
      {/* Sheet 01: hero */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-8 md:pt-[88px] pb-24">
        <div className="grid md:grid-cols-[1.15fr_1fr] gap-12 md:gap-16 items-center">
          <div className="flex flex-col gap-5 md:gap-7">
            <p className={mono}>SHEET 01 · PRACTICAL EDUCATION</p>
            <h1 className="m-0 font-medium text-[clamp(42px,5.6vw,76px)] leading-[1.02] tracking-[-.01em]">The education you <em className="text-[#6B1E2A]">can’t outsource.</em></h1>
            <p className="m-0 text-[20px] md:text-[24px] leading-[1.4] max-w-[36ch]">
              Practice hard decisions in real-world scenarios. Try one change in your own life and keep a private record of what worked in your Almanac.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link className="btn-gold" href="/programs/aapex">Start my first module free</Link>
              <Link className="btn-line" href="/launchpad">Learn with a cohort</Link>
            </div>

          </div>
          <div className="plate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={P + "mountain-path-golden-peaks.jpg"} alt="Oil painting: a mountain path winding toward golden peaks" style={{ aspectRatio: "13 / 10" }} fetchPriority="high" />
            <div className="plate-caption" style={{ borderTop: "1px solid #001F11", paddingTop: 10 }}><span>WHERE YOU STAND</span><span>WHERE YOU&apos;RE GOING</span></div>
          </div>
        </div>
      </section>

      {/* Sheet 02: the shift */}
      <section aria-labelledby="shift-h" style={{ background: "#001F11", color: "#F2EEE3" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 md:py-24 flex flex-col gap-10">
          <div className="flex flex-col gap-3 max-w-[860px]">
            <p className={mono} style={{ color: "#C8A97E" }}>SHEET 02 · A PRACTICE EXERCISE</p>
            <h2 id="shift-h" className="m-0 font-medium text-[clamp(38px,4.8vw,58px)] leading-[1.05]">Would you take the promotion?</h2>
          </div>
          <ol className="list-none m-0 p-0 grid gap-6 md:grid-cols-3">
            {([
              ["I", "Make the call", "A promotion pays more but takes you away from home. Which commitment would you protect? Write down what you would choose and why."],
              ["II", "Try it this week", "Put that choice on your calendar. If family time came first, block one evening and tell your team when you’ll be offline."],
              ["III", "Keep the evidence", "Use your private Almanac to compare what you intended with what happened. Return to it when the next offer comes."],
            ] as const).map(([n, t, d]) => (
              <li key={n} className="flex flex-col gap-3 pt-5" style={{ borderTop: "1.5px solid #C8A97E" }}>
                <span className="mono text-[13px]" style={{ color: "#C8A97E" }}>{n}</span>
                <span className="label text-[26px] leading-[1.15] tracking-[.03em]">{t}</span>
                <span className="text-[19px] leading-[1.55]" style={{ color: "#D9D3C2" }}>{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Program Library entry */}
      <section aria-label="Program library" className="mx-auto max-w-[1280px] px-5 md:px-10 pt-24 md:pt-[104px]">
        <Link href="/programs" className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-center no-underline p-7 md:p-9" style={{ background: "#001F11", color: "#F2EEE3", border: "1.5px solid #001F11", boxShadow: "8px 8px 0 #C8A97E" }}>
          <span className="flex flex-col gap-3.5 min-w-0">
            <span className={mono} style={{ color: "#C8A97E" }}>SHEET 03 · THE PROGRAM LIBRARY</span>
            <span className="label font-bold text-[clamp(36px,5vw,56px)] leading-none tracking-[.05em]">Enter the Program Library</span>
            <span className="text-[21px] leading-[1.45]" style={{ color: "#D9D3C2" }}>Start with AAPEX, the keystone. Then keep going: Identity, Values, Character and the rest of the circuit.</span>
            <span className="flex gap-2 flex-wrap">
              {COVERS.map((c) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c} src={`${C}${c}.png`} alt="" className="w-[120px] object-cover" style={{ aspectRatio: "16 / 9", outline: "1px solid #A8842C", outlineOffset: -3 }} />
              ))}
              <span className="w-[120px] flex items-center justify-center mono text-[12px]" style={{ aspectRatio: "16 / 9", border: "1px dashed #6A7A90", color: "#C8A97E" }}>+ MORE</span>
            </span>
          </span>
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" className="hidden md:block"><circle cx="32" cy="32" r="30" fill="none" stroke="#C8A97E" strokeWidth="1.5" /><path d="M20 32 H44 M35 23 L44 32 L35 41" fill="none" stroke="#F2EEE3" strokeWidth="2.4" /></svg>
        </Link>
      </section>

      {/* Sheet 02: the keystone */}
      <section id="keystone" aria-labelledby="aapex-h" className="mx-auto max-w-[1280px] px-5 md:px-10 pt-[72px] pb-24 md:pb-[104px]">
        <div className="grid md:grid-cols-[1fr_1.1fr] gap-12 md:gap-16 items-center">
          <div className="plate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={P + "figure-doorway-golden-light.jpg"} alt="Oil painting: a figure in a doorway of golden light" style={{ aspectRatio: "4 / 3" }} loading="lazy" />
            <div className="plate-caption"><span>THE DOORWAY</span><span>24 MODULES · 3 PHASES</span></div>
          </div>
          <div className="flex flex-col gap-5">
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 04 · THE KEYSTONE</p>
            <h2 id="aapex-h" className="m-0 font-medium text-[clamp(44px,5.5vw,64px)] leading-[1.02]">AAPEX. The keystone program.</h2>
            <p className="m-0 text-[22px] leading-[1.5]" style={{ color: "#3A3A38" }}>
              Across 24 self-paced modules, turn your values into goals, put your strengths to work and plan how to recover from a setback. Start with a free lesson on gratitude.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2" style={{ border: "1px solid #001F11" }}>
              <div className="p-5 flex flex-col gap-1.5" style={{ background: "#0B2E1F", color: "#F2EEE3" }}>
                <span className="label text-[20px]">Service members &amp; veterans</span>
                <span className="text-[30px] leading-[1.1]">Free. The full program.</span>
                <span className="mono text-[12px]" style={{ color: "#C8A97E" }}>SERVICE VERIFIED AT SIGN-UP</span>
              </div>
              <div className="p-5 flex flex-col gap-1.5">
                <span className="label text-[20px]">Everyone else</span>
                <span className="text-[30px] leading-[1.1]">{usd((await prices()).aapex)}. The full program.</span>
                <span className="mono text-[12px]" style={{ color: "#3A3A38" }}>SAME PROGRAM, SAME RECORD</span>
              </div>
            </div>
            <div className="flex gap-4 flex-wrap">
              <Link className="btn-gold" href="/programs/aapex">Start AAPEX</Link>
              <Link className="btn-line" href="/military">Serving or a veteran? Verify</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sheet 06: the Independents */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 md:py-[104px]">
        <div className="grid md:grid-cols-2 gap-12 md:gap-[72px] items-start">
          <div className="flex flex-col gap-4">
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 05 · WHO THIS IS FOR</p>
            <h2 className="m-0 font-medium text-[clamp(44px,5vw,60px)] leading-[1.04]">The Independents.</h2>
            <p className="m-0 italic text-[30px] leading-[1.2]" style={{ color: "#6B1E2A" }}>For the independent souls.</p>
            <p className="m-0 text-[22px] leading-[1.55]" style={{ color: "#3A3A38" }}>You think for yourself, you&apos;ve read widely, and you don&apos;t quite fit anywhere. The Vantage gives you the fundamentals, then trains you to find your own variables.</p>
          </div>
          <figure className="m-0 pt-6 flex flex-col gap-3.5" style={{ borderTop: "2px solid #6B1E2A" }}>
            <blockquote className="m-0 italic text-[26px] md:text-[28px] leading-[1.4]">&ldquo;If I am not for myself, who will be for me? If I am only for myself, what am I? And if not now, when?&rdquo;</blockquote>
            <figcaption className="mono text-[13px]" style={{ color: "#3A3A38" }}>HILLEL THE ELDER · PIRKEI AVOT 1:14</figcaption>
          </figure>
        </div>
      </section>

      {/* Sheet 07: cohorts */}
      <section id="cohort" className="band-tan" aria-labelledby="cohort-h" style={{ background: "#C8A97E" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 flex flex-col gap-8">
          <div className="flex flex-col gap-2.5 max-w-[760px]">
            <p className={mono}>SHEET 06 · LAUNCHPAD COHORTS · MILITARY AND CIVILIAN</p>
            <h2 id="cohort-h" className="m-0 font-medium text-[clamp(40px,5vw,56px)] leading-[1.04]">Join a Launchpad Cohort.</h2>
            <p className="m-0 text-[21px] leading-[1.5]">Lifelong education works better among people. Here&apos;s the year at a glance, marked military or civilian. Military dates are for service members and veterans only, and they&apos;re free.</p>
          </div>
          <CohortCalendar months={monthsAhead()} entries={entries} tone="tan" />
          <div className="grid md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr] gap-6 items-stretch">
            <div className="p-7 flex flex-col gap-3.5" style={{ background: "#0B2E1F", color: "#F2EEE3", border: "1.5px solid #0B2E1F" }}>
              <span className="label text-[26px] tracking-[.06em]">Serving or served?</span>
              <span className="text-[34px] leading-[1.05]">Free.</span>
              <p className="m-0 text-[19px] leading-[1.5]" style={{ color: "#D9D3C2" }}>Military and veteran Launchpad Cohorts cost nothing. Voluntary, off duty, facilitated. Apply for a seat in the next one.</p>
              <div className="flex gap-3 flex-wrap mt-auto">
                <Link href="/airman/apply" className="no-underline label text-[18px] px-6 min-h-[48px] inline-flex items-center" style={{ background: "#C8A97E", color: "#001F11" }}>Apply free</Link>
                <Link href="/military" className="no-underline label text-[18px] px-6 min-h-[48px] inline-flex items-center" style={{ color: "#F2EEE3", border: "1.5px solid #F2EEE3" }}>How it works</Link>
              </div>
            </div>
            <div className="p-7 flex flex-col gap-3.5" style={{ background: "#F2EEE3", border: "1.5px solid #001F11" }}>
              <span className="label text-[26px] tracking-[.06em]">I have a code</span>
              <p className="m-0 text-[19px] leading-[1.5]">Your facilitator gave you one. Enter it to start Launchpad Cohort onboarding: profile, seat and calendar, saved.</p>
              <form method="get" action="/cohort/join" className="flex gap-3 flex-wrap items-end">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cohort-code" className="mono text-[12px] tracking-[.1em]">COHORT CODE</label>
                  <input id="cohort-code" name="code" required autoCapitalize="characters" autoComplete="off" spellCheck={false} className="mono text-[18px] w-[220px] min-h-[48px] box-border px-3.5 py-3 uppercase" style={{ border: "1.5px solid #001F11", background: "#F2EEE3" }} />
                </div>
                <button type="submit" className="btn-gold">Join</button>
              </form>
            </div>
            <div className="p-7 flex flex-col gap-3.5" style={{ background: "#F2EEE3", border: "1.5px solid #001F11" }}>
              <span className="label text-[26px] tracking-[.06em]">No code yet? Pick a date</span>
              <p className="m-0 text-[19px] leading-[1.5]">Explore a lineup and apply for a group that fits your goals. Check Launchpad for eligibility and pricing.</p>
              <ol className="list-none m-0 p-0" style={{ borderTop: "1px solid #001F11" }}>
                {LINEUPS.map((l) => (
                  <li key={l.n} className="grid grid-cols-[44px_minmax(0,1fr)_auto] gap-2.5 items-center py-2.5" style={{ borderBottom: "1px solid #CFC7B3" }}>
                    <span className="mono text-[12px]">L{String(l.n).padStart(2, "0")}</span>
                    <span className="text-[18px] leading-[1.25]">{l.name}</span>
                    <Link href="/launchpad#apply" className="mono text-[12px] no-underline px-2.5 min-h-[44px] inline-flex items-center" style={{ border: "1px solid #001F11" }}>
                      {l.n === 1 && starts ? starts : <Gap className="" fallback="Dates soon">[DATE]</Gap>}
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="flex justify-between items-center gap-3 flex-wrap">
                <Link href="/launchpad" className="label text-[17px]">See all 8 lineups on Launchpad Cohorts</Link>
                <span className="mono text-[12px]">MILITARY COHORTS FREE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="narrative" className="bg-[#0B2E1F] text-[#F2EEE3]">
        <div className="wrap py-16 md:py-24 text-center">
          <p className={mono} style={{ color: "#C8A97E" }}>SHEET 07 · THE VANTAGE IMPRINT</p>
          <h2 id="narrative" className="title my-5 text-[clamp(42px,6vw,76px)] leading-none">The Narrative Vantage</h2>
          <p className="mx-auto max-w-[46ch] text-[22px] leading-snug">Three series, each beginning with a choice. Follow the consequences on the page and ask what you would have done.</p>
          <div className="grid md:grid-cols-3 gap-12 md:gap-6 my-12">
            {WORKS.map((work) => (
              <Link key={work.slug} href={`/shelf#${work.slug}`} className="group no-underline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/shelf/${work.slug}-front.webp`} alt="" loading="lazy" className="mx-auto w-[190px] aspect-[2/3] shadow-xl motion-safe:transition-transform group-hover:-translate-y-1" />
                <h3 className="title mt-6 mb-2 text-[28px] leading-tight group-hover:underline">{work.title}</h3>
                <p className="m-0 italic mx-auto max-w-[28ch] text-lg">{work.head}</p>
              </Link>
            ))}
            <Link href="/shelf#updates" className="group no-underline">
              <span className="mx-auto grid place-content-center w-[190px] aspect-[2/3] bg-[#631E2A] border-double border-4 border-[#C8A97E] shadow-xl motion-safe:transition-transform group-hover:-translate-y-1">
                <span className={mono}>SERIES</span>
                <span className="title text-7xl text-[#E3C494]">III</span>
                <span className={mono}>VOLUME ONE</span>
              </span>
              <h3 className="title mt-6 mb-2 text-[28px] leading-tight group-hover:underline">Title to be announced</h3>
              <p className="m-0 italic text-lg">Get publication updates.</p>
            </Link>
          </div>
          <Link href="/shelf" className="label text-xl underline underline-offset-8">Explore the Shelf</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 md:py-[104px] flex flex-col items-center gap-5 text-center">
        <Lockup layout="stacked" height={150} />
        <h2 className="m-0 mt-4 label font-bold text-[clamp(40px,6vw,64px)] tracking-[.06em]">Builders, not spectators.</h2>
        <p className="m-0 text-[22px] leading-[1.5] max-w-[40ch]" style={{ color: "#3A3A38" }}>The education you can&apos;t outsource, cheat or be replaced in.</p>
        <Link href="/programs" className="no-underline label text-[19px] px-7 min-h-[48px] inline-flex items-center" style={{ background: "#6B1E2A", color: "#F2EEE3" }}>See the programs</Link>
      </section>
    </div>
  );
}
