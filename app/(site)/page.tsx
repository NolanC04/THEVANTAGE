import { Community } from "@/components/Community";
import { FieldGuide } from "./FieldGuide";
import { Practice } from "./Practice";
import { StoneCover, stoneTitle } from "./shelf/StoneCover";
import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import Link from "next/link";
import { Lockup } from "@/components/brand/Brand";
import { CohortCalendar } from "@/components/CohortCalendar";
import { WORKS } from "./shelf/works";
import { calendarEntries, monthsAhead } from "@/lib/cohort-calendar";

export const dynamic = "force-dynamic";

const P = "/images/paintings/";
const C = "/images/covers/";
const COVERS = ["IDENTITY", "VALUES", "CHARACTER", "EVOLUTION", "CRAFT"];

const mono = "mono text-[13px] tracking-[.12em] m-0";

export default async function Home() {
  const book = await prices();
  const entries = await calendarEntries();
  return (
    <div style={{ color: "#001F11" }}>
      <FieldGuide />
      <details id="practice" className="wrap mb-12">
        <summary className="cursor-pointer text-[23px] border-y border-[#a8842c] py-4">See a worked example and the research behind it</summary>
        <Practice />
      </details>

      {/* Program Library entry */}
      <section aria-label="Program library" className="mx-auto max-w-[1280px] px-5 md:px-10 pt-24 md:pt-[104px]">
        <Link href="/programs" className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-center no-underline p-7 md:p-9" style={{ background: "#001F11", color: "#F2EEE3", border: "1.5px solid #001F11", boxShadow: "8px 8px 0 #C8A97E" }}>
          <span className="flex flex-col gap-3.5 min-w-0">
            <span className={mono} style={{ color: "#C8A97E" }}>SHEET 03 · THE PROGRAM LIBRARY</span>
            <span className="label font-bold text-[clamp(36px,5vw,56px)] leading-none tracking-[.05em]">Browse the programs</span>
            <span className="text-[21px] leading-[1.45]" style={{ color: "#D9D3C2" }}>Choose a skill to work on. Compare lesson topics, outcomes and prices before you enroll.</span>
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
            <h2 id="aapex-h" className="m-0 font-medium text-[clamp(44px,5.5vw,64px)] leading-[1.02]">Start with AAPEX.</h2>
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
                <span className="text-[30px] leading-[1.1]">{usd(book.aapex)}. The full program.</span>
                <span className="mono text-[12px]" style={{ color: "#3A3A38" }}>SAME PROGRAM, SAME RECORD</span>
              </div>
            </div>
            <div className="flex gap-4 flex-wrap">
              <Link className="btn-gold" href="/programs/aapex">Try the free lesson</Link>
              <Link className="btn-line" href="/military">Serving or a veteran? Verify</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap pb-20" aria-labelledby="offers">
        <p className={mono}>SHEET 05 · WORK WITH OTHERS</p>
        <h2 id="offers" className="title text-[clamp(38px,5vw,58px)] leading-tight my-6">Who do you want to learn with?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            ["A small group", "Launchpad Cohorts", "Practice one skill each week for three weeks. Bring back what happened and compare notes with your group.", "Explore the eight lineups", "/launchpad"],
            ["Nolan Langford", "One-on-one", `Spend an hour a day with Nolan for one week. Leave with a written assessment and a personal plan. ${usd(book.one_on_one)} for the week.`, "Review the week and apply", "/one-on-one"],
            ["My team", "Organizations", "Run a facilitated cohort for your workplace. Your team practices together and each person keeps a private Almanac.", "Discuss a group cohort", "/organizations#contact"],
          ].map(([audience, name, description, action, href]) => (
            <article key={name} className="flex flex-col border-t-2 border-[#A8842C] pt-5">
              <p className="label m-0 text-[#6B1E2A]">{audience}</p>
              <h3 className="title text-[32px] leading-tight my-3">{name}</h3>
              <p className="m-0 mb-6 text-xl leading-snug">{description}</p>
              <Link className="mt-auto text-lg underline underline-offset-4" href={href}>{action} →</Link>
            </article>
          ))}
        </div>
      </section>

      <Community />

      {/* Sheet 06: cohorts */}
      <section id="cohort" className="band-tan" aria-labelledby="cohort-h" style={{ background: "#C8A97E" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 flex flex-col gap-8">
          <div className="flex flex-col gap-2.5 max-w-[760px]">
            <p className={mono}>SHEET 06 · LAUNCHPAD COHORTS · MILITARY AND CIVILIAN</p>
            <h2 id="cohort-h" className="m-0 font-medium text-[clamp(40px,5vw,56px)] leading-[1.04]">Join a Launchpad Cohort.</h2>
            <p className="m-0 text-[21px] leading-[1.5]">Three weeks, three AAPEX modules and up to 30 people. Civilian seats are {usd(book.cohort)}. Military cohorts are free for service members and veterans.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link className="btn-gold" href="/launchpad#apply">Apply for a seat</Link>
            <Link className="btn-line" href="/airman/apply">Military application</Link>
            <Link className="btn-line" href="/cohort/join">Enter a cohort code</Link>
          </div>
          <details>
            <summary className="cursor-pointer text-2xl py-4 border-y">View the cohort calendar</summary>
            <CohortCalendar months={monthsAhead()} entries={entries} tone="tan" />
          </details>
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
            <Link href="/shelf#spirit-of-stone" className="group no-underline">
              <span className="block mx-auto w-[190px] motion-safe:transition-transform group-hover:-translate-y-1">
                <StoneCover />
              </span>
              <h3 className="title mt-6 mb-2 text-[28px] leading-tight group-hover:underline">{stoneTitle}</h3>
              <p className="m-0 italic text-lg">Get publication updates.</p>
            </Link>
          </div>
          <Link href="/shelf" className="label text-xl underline underline-offset-8">Explore the Shelf</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 md:py-[104px] flex flex-col items-center gap-5 text-center">
        <Lockup layout="stacked" height={150} />
        <h2 className="m-0 mt-4 label font-bold text-[clamp(40px,6vw,64px)] tracking-[.06em]">The education you can’t outsource.</h2>
        <p className="m-0 text-[22px] leading-[1.5] max-w-[40ch]" style={{ color: "#3A3A38" }}>Start with one exercise you can put to work today.</p>
        <Link href="#guide" className="no-underline label text-[19px] px-7 min-h-[48px] inline-flex items-center" style={{ background: "#6B1E2A", color: "#F2EEE3" }}>Build a plan</Link>
      </section>
    </div>
  );
}
