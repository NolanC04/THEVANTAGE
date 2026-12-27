import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import { Gap } from "@/components/Gap";
import Link from "next/link";
import lineupsJson from "@/content/aapex/lineups.json";
import { currentCohort } from "@/lib/content";
import { Lockup } from "@/components/brand/Brand";
import { CohortCalendar } from "@/components/CohortCalendar";
import { VantagePoints, type Scene } from "@/components/VantagePoints";
import { calendarEntries, monthsAhead } from "@/lib/cohort-calendar";

export const dynamic = "force-dynamic";

const P = "/images/paintings/";
const C = "/images/covers/";
const COVERS = ["IDENTITY", "VALUES", "CHARACTER", "EVOLUTION", "CRAFT"];
const LINEUPS = (lineupsJson as { lineups: { n: number; name: string }[] }).lineups.slice(0, 3);
/** Ordinary places, each one a vantage. Images and lines from Nolan's campaign boards. */
const SCENES: Scene[] = [
  { key: "grocery", place: "The grocery store", value: "Discipline", line: "Even the ordinary can be a vantage.", alt: "A man with a backpack pausing at the end of a grocery aisle" },
  { key: "mountains", place: "The mountains", value: "Perspective", line: "A change in view creates a new vantage.", alt: "A hiker sitting on a rock above layered mountain ridges at sunset" },
  { key: "ballgame", place: "The ball game", value: "Community", line: "Community, competition and perspective, all from a vantage.", alt: "A fan in a cap watching a night ball game from the stands" },
  { key: "classroom", place: "The classroom", value: "Growth", line: "Every lesson is a chance to gain a new vantage.", alt: "A student writing in a notebook in a classroom" },
  { key: "datenight", place: "Date night", value: "Connection", line: "Connection, rest and intentional time, all from a vantage.", alt: "A couple smiling at each other across a candlelit table" },
  { key: "concert", place: "The concert", value: "Inspiration", line: "Energy, expression and shared moments: a different vantage.", alt: "A crowd at a concert, one hand raised toward the stage lights" },
  { key: "study", place: "Silent study", value: "Focus", line: "Focus, discipline and growth: a deliberate vantage.", alt: "A young man writing by a green lamp in a quiet library" },
  { key: "bedroom", place: "The bedroom", value: "Rest and reset", line: "Rest, reflection and renewal, preparing for a new vantage.", alt: "A man lying back in bed in warm lamplight, looking up" },
];
const mono = "mono text-[13px] tracking-[.12em] m-0";
const fmt = (d: string | null | undefined) => (d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }).toUpperCase() : null);

export default async function Home() {
  const cohort = await currentCohort();
  const starts = fmt(cohort?.starts_on);
  const entries = await calendarEntries();
  return (
    <div style={{ color: "#001F11" }}>
      {/* Sheet 01: hero */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-14 md:pt-[88px] pb-24">
        <div className="grid md:grid-cols-[1.15fr_1fr] gap-12 md:gap-16 items-center">
          <div className="flex flex-col gap-7">
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 01 · ANY CIRCUMSTANCE CAN BE A VANTAGE POINT</p>
            <h1 className="m-0 font-medium text-[clamp(44px,5.6vw,76px)] leading-[1.02] tracking-[-.01em]">The Vantage point of practical purpose.</h1>
            <p className="m-0 italic text-[clamp(28px,3vw,38px)] leading-[1.15]" style={{ color: "#6B1E2A" }}>The education you can&apos;t outsource.</p>
            <p className="m-0 text-[22px] md:text-[24px] leading-[1.45] max-w-[36ch]" style={{ color: "#3A3A38" }}>
              Rewrite the defaults you were handed. As AI and endless information take over technical knowledge, The Vantage teaches what no one can learn for you: timeless principles, practical skills and the judgment to use them. Programs built as the modern book: read it, practice it, record it, prove it.
            </p>
            <div className="flex gap-4 flex-wrap pt-2">
              <Link className="btn-gold" href="/launchpad">Open Launchpad Cohorts</Link>
              <Link className="btn-line" href="#cohort">See when Launchpad Cohorts start</Link>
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
            <p className={mono} style={{ color: "#C8A97E" }}>SHEET 02 · EDUCATION FOR THE MASSES</p>
            <h2 id="shift-h" className="m-0 font-medium text-[clamp(38px,4.8vw,58px)] leading-[1.05]">When the facts are free, what&apos;s left is knowing how to apply them.</h2>
          </div>
          <ol className="list-none m-0 p-0 grid gap-6 md:grid-cols-3">
            {([
              ["I", "What can be automated, will be.", "Look-ups, procedures and technical answers are a prompt away. Schooling built on memorising them is losing its ground."],
              ["II", "What can't be outsourced, cheated or replaced.", "Discipline, perspective, skill and the courage to build. Timeless principles, practiced in your own life, where no one can do the work for you."],
              ["III", "Taught the way a coach teaches.", "Fundamentals first, then training to find your own variables. Not a course you finish: a practice you keep for life."],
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

      {/* Sheet 03: meaning and capacity */}
      <section aria-labelledby="crisis-h" className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 md:py-[104px] flex flex-col gap-10">
        <div className="flex flex-col gap-4 max-w-[900px]">
          <p className={mono} style={{ color: "#3A3A38" }}>SHEET 03 · WHY THIS EXISTS</p>
          <h2 id="crisis-h" className="m-0 font-medium text-[clamp(40px,5vw,60px)] leading-[1.04]">Ending the crisis of meaning and capacity.</h2>
          <p className="m-0 text-[22px] leading-[1.55]" style={{ color: "#3A3A38" }}>The simple things in life, understood a little further, interrupt the autopilot. Understanding is where enjoyment begins.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {([
            ["Meaning, no capacity", "You know what matters, and you're worn down. You burn out, then drift into distraction.", "We build the capacity to carry it."],
            ["Capacity, no meaning", "You can outwork anyone. You act endlessly, and none of it adds up to a reason.", "We give the work a reason."],
            ["Neither, yet", "You're untrained and aimless. No one has shown you where your path could lead.", "We project the pathway."],
          ] as const).map(([t, d, a]) => (
            <div key={t} className="p-7 flex flex-col gap-3" style={{ border: "1.5px solid #001F11", background: "#FBF8F1" }}>
              <span className="label text-[24px] tracking-[.05em]">{t}</span>
              <span className="text-[19px] leading-[1.5]" style={{ color: "#3A3A38" }}>{d}</span>
              <span className="italic text-[22px] leading-[1.3] mt-auto" style={{ color: "#6B1E2A" }}>{a}</span>
            </div>
          ))}
        </div>
        <p className="m-0 text-[clamp(24px,2.6vw,30px)] leading-[1.35] max-w-[34ch] font-medium">No one should wake up at fifty to a horrified epiphany of regret.</p>
      </section>

      {/* Sheet 04: any circumstance, a pinned slideshow driven by scroll */}
      <VantagePoints scenes={SCENES} />

      {/* Program Library entry */}
      <section aria-label="Program library" className="mx-auto max-w-[1280px] px-5 md:px-10 pt-24 md:pt-[104px]">
        <Link href="/programs" className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-center no-underline p-7 md:p-9" style={{ background: "#001F11", color: "#F2EEE3", border: "1.5px solid #001F11", boxShadow: "8px 8px 0 #C8A97E" }}>
          <span className="flex flex-col gap-3.5 min-w-0">
            <span className={mono} style={{ color: "#C8A97E" }}>THE PROGRAM LIBRARY</span>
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
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 05 · THE KEYSTONE</p>
            <h2 id="aapex-h" className="m-0 font-medium text-[clamp(44px,5.5vw,64px)] leading-[1.02]">AAPEX. The keystone program.</h2>
            <p className="m-0 text-[22px] leading-[1.5]" style={{ color: "#3A3A38" }}>
              Every Vantage program rests on it. The full program runs self-paced in the app: 24 modules across three phases (Reflect, Reveal, Resolve), GENE reading the reasoning behind your answers, and the Almanac keeping your record.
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
            <p className={mono} style={{ color: "#3A3A38" }}>SHEET 06 · WHO THIS IS FOR</p>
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
            <p className={mono}>SHEET 07 · LAUNCHPAD COHORTS · MILITARY AND CIVILIAN</p>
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
              <p className="m-0 text-[19px] leading-[1.5]">Choose a lineup, then enroll in full AAPEX. The seat comes with the program; it isn&apos;t sold on its own.</p>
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

      {/* Nocturnes */}
      <section aria-labelledby="nocturnes-h" className="overflow-hidden" style={{ background: "#111111", color: "#EDEDED" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-24 grid md:grid-cols-2 gap-16 items-center">
          <div className="relative w-[min(420px,72vw)] justify-self-center">
            <span aria-hidden="true" className="absolute inset-0 flex p-[18px] box-border" style={{ background: "#161616", border: "1px solid #3A3A3A", transform: "translateX(-46px) rotate(-7deg)", boxShadow: "0 24px 40px -20px #000" }}><span className="text-[15px] tracking-[.3em]" style={{ color: "#5A5A5A" }}>VOLUME TWO</span></span>
            <span aria-hidden="true" className="absolute inset-0 flex justify-end p-[18px] box-border" style={{ background: "#1C1C1C", border: "1px solid #3A3A3A", transform: "translateX(46px) rotate(6deg)", boxShadow: "0 24px 40px -20px #000" }}><span className="text-[15px] tracking-[.3em]" style={{ color: "#5A5A5A" }}>VOLUME THREE</span></span>
            <Link href="/nocturnes" aria-label="Nocturnes, Volume One" className="relative z-[2] w-full flex flex-col gap-[18px] p-6 box-border no-underline" style={{ aspectRatio: "2 / 3", background: "#0D0D0D", border: "1px solid #3A3A3A", color: "#EDEDED", boxShadow: "0 30px 50px -30px #000" }}>
              <span className="flex-1 min-h-0 p-1.5 flex" style={{ border: "1px solid #6A6A6A" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={P + "stone-steps-lit-doorway.jpg"} alt="Cover plate: stone steps rising to a lit doorway, in black and white" className="w-full h-full object-cover block" style={{ filter: "grayscale(1)" }} loading="lazy" />
              </span>
              <span className="flex flex-col items-center gap-1.5 text-center">
                <span className="text-[clamp(32px,4vw,44px)] tracking-[.16em] leading-none">NOCTURNES</span>
                <span className="text-[15px] tracking-[.3em]" style={{ color: "#BDBDBD" }}>VOLUME ONE</span>
                <span className="text-[16px] tracking-[.12em]">NOLAN LANGFORD</span>
              </span>
            </Link>
          </div>
          <div className="flex flex-col gap-5">
            <p className={mono} style={{ color: "#A8A8A8" }}>FROM THE VANTAGE IMPRINT</p>
            <h2 id="nocturnes-h" className="m-0 font-medium text-[clamp(52px,6vw,72px)] leading-none">The Nocturnes</h2>
            <p className="m-0 text-[22px] leading-[1.55]" style={{ color: "#CFCFCF" }}>Thrillers and mystery embodying the Vantage philosophies through narratives.</p>
            <p className="m-0 mono text-[13px]" style={{ color: "#A8A8A8" }}>VOLUME ONE · NINE STORIES · {usd((await prices()).nocturnes)} · <Gap className="" fallback="COMING SOON">[NOLAN: release date]</Gap></p>
            <Link href="/nocturnes" className="self-start no-underline label text-[19px] px-[26px] min-h-[48px] inline-flex items-center" style={{ color: "#EDEDED", border: "1.5px solid #EDEDED" }}>See Volume One</Link>
          </div>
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
