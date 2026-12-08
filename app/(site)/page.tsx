import Link from "next/link";
import { Nocturnes } from "@/components/Nocturnes";
import { ArtOfTheProgram } from "@/components/survey/ArtOfTheProgram";
import { ClaimsLadder } from "@/components/survey/ClaimsLadder";
import { Independents } from "@/components/survey/Independents";

const P = "/images/paintings/";

export default function Home() {
  return (
    <>
      <section className="relative flex flex-col overflow-hidden h-[100svh] min-h-[560px] md:h-auto md:min-h-[920px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-img absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "center 40%" }}
          src={P + "ridge-first-light.jpg"}
          alt="Oil painting of a lone figure seated on a ridge, watching first light break over the valley"
          fetchPriority="high"
        />
        <div className="scrim" />
        <div className="hero-copy wrap relative mt-auto pb-14 md:pb-28">
          <p className="eyebrow">The Vantage by Langford</p>
          <h1 className="display mt-5 md:mt-7">Author the life you were built for.</h1>
          <p className="body mt-5 md:mt-7 max-w-[34rem] text-[16px] md:text-[18px]" style={{ color: "var(--color-text)" }}>
            Programs for people in transition who intend to build.
          </p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5 mt-8 md:mt-12">
            <Link className="btn-gold" href="/begin?next=/programs/aapex/1">
              Begin with the free module
            </Link>
            <a href="#art" className="text-[15px] tracking-[.04em] underline-offset-[6px]" style={{ color: "var(--color-text)" }}>
              How a program works
            </a>
            <Link href="/cohort/join" className="text-[15px] tracking-[.04em] underline-offset-[6px]" style={{ color: "var(--color-text)" }}>
              Join your cohort
            </Link>
          </div>
        </div>
      </section>

      <section className="section wrap max-w-[980px] text-center">
        <p className="quote m-0 text-[clamp(30px,4vw,52px)] leading-[1.25]">Turbulence takes away structure. Structure gives back direction.</p>
        <p className="body mx-auto mt-10 max-w-[34rem]">
          Programs for people in transition who intend to build. Each one is measured, personal, and leaves you a record that&apos;s yours to keep.
        </p>
      </section>

      <ArtOfTheProgram />

      <section aria-labelledby="library-h" className="section wrap">
        <Link href="/programs" className="no-underline block rule-top border-b border-[var(--color-rule)] py-12 md:py-16" style={{ color: "var(--color-text)" }}>
          <p className="eyebrow">The Program Library</p>
          <span id="library-h" className="display block mt-5 text-[clamp(40px,6vw,84px)]">Enter the Program Library →</span>
          <span className="body block mt-5 max-w-[34rem] text-[16px]">AAPEX is the keystone. More programs are on the shelf, and more are coming.</span>
        </Link>
      </section>

      <section aria-labelledby="aapex-h" className="wrap pb-[var(--section)] grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div className="frame aspect-[4/5]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={P + "mountain-path-golden-peaks.jpg"} alt="Oil painting of a mountain path climbing toward golden peaks" loading="lazy" />
        </div>
        <div>
          <p className="eyebrow">The keystone program</p>
          <h2 id="aapex-h" className="display mt-5">AAPEX</h2>
          <p className="quote mt-6 mb-0 text-[clamp(22px,2.4vw,30px)] leading-snug">Pressure can&apos;t move what&apos;s dug deep enough.</p>
          <p className="body mt-6 max-w-[32rem]">Twenty-four modules in three phases: Reflect, Reveal, Resolve. Every module teaches one principle, tests it in a scenario, and leaves an entry in your Almanac.</p>
          <dl className="mt-8 m-0">
            {[
              ["Free", "Module one, whole, for anyone."],
              ["Free in full", "For serving members and veterans, verified."],
              ["In a cohort", "Live, with Launchpad in the room."],
            ].map(([t, d]) => (
              <div key={t} className="rule-top py-4 flex flex-wrap justify-between gap-4">
                <dt className="title text-[22px] m-0">{t}</dt>
                <dd className="body m-0 text-[16px]">{d}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5 mt-10">
            <Link className="btn-gold" href="/programs/aapex">See AAPEX</Link>
            <Link href="/military">Serving or a veteran? It&apos;s free.</Link>
          </div>
        </div>
      </section>

      <ClaimsLadder />

      <section aria-labelledby="ways" className="section wrap">
        <h2 id="ways" className="h2 text-center">Three ways in</h2>
        <div className="grid mt-14 md:mt-[88px] rule-top" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
          {[
            { href: "/begin?next=/programs/aapex/1", eyebrow: "Begin", price: "Free", unit: "", line: "The first module, whole.", gold: false },
            { href: "/join", eyebrow: "The Library", price: "$29", unit: "a month", line: "Every program, your guide, your Almanac.", gold: true },
            { href: "/cohort", eyebrow: "The Cohort", price: "$1,200", unit: "", line: "Ten weeks, live, twenty seats.", gold: false },
          ].map((w, i) => (
            <Link
              key={w.eyebrow}
              href={w.href}
              className={`no-underline px-6 md:px-10 py-12 border-b border-[var(--color-rule)] ${i > 0 ? "md:border-l" : ""}`}
              style={{ color: "var(--color-text)" }}
            >
              <p className={`eyebrow ${w.gold ? "" : "eyebrow-dim"}`}>{w.eyebrow}</p>
              <p className="title mt-5 mb-0 text-[40px] font-light">
                {w.price} {w.unit && <span className="text-[20px]" style={{ color: "var(--color-muted)" }}>{w.unit}</span>}
              </p>
              <p className="body mt-3 mb-0 text-[16px]">{w.line}</p>
            </Link>
          ))}
        </div>
        <p className="mt-12 text-center text-[15px]" style={{ color: "var(--color-dim)" }}>
          The inner circle is by invitation. Organizations, <Link href="/organizations">see licensing</Link>.
        </p>
      </section>

      <section aria-labelledby="cohort-h" className="wrap pb-[var(--section)]">
        <div className="rule-top pt-10 grid md:grid-cols-[1fr_minmax(0,420px)] gap-10 items-end">
          <div>
            <p className="eyebrow">Already in a cohort</p>
            <h2 id="cohort-h" className="h2-sm mt-4">Join your cohort.</h2>
            <p className="body mt-4 mb-0 max-w-[30rem] text-[16px]">Enter the code your facilitator gave you. It opens your cohort with everything you&apos;ve saved.</p>
          </div>
          <form method="get" action="/cohort/join" className="flex flex-wrap items-end gap-5">
            <div className="field flex-[1_1_200px]">
              <label htmlFor="cohort-code">Cohort code</label>
              <input id="cohort-code" name="code" autoCapitalize="characters" autoComplete="off" spellCheck={false} required style={{ letterSpacing: ".2em" }} />
            </div>
            <button className="btn-line" type="submit">Go</button>
          </form>
        </div>
      </section>

      <Nocturnes />

      <section aria-label="From the founder" className="relative min-h-[640px] md:min-h-[760px] flex items-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={P + "crag-misted-valley-aqueduct.jpg"} alt="A figure resting on a crag above a misted valley crossed by an aqueduct" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(13,11,8,.35) 0%, rgba(13,11,8,.88) 70%)" }} />
        <div className="wrap relative py-28 flex justify-end">
          <figure className="m-0 max-w-[520px]">
            <blockquote className="quote m-0 text-[clamp(28px,3.2vw,38px)] leading-[1.3]">
              Twice, turbulence took my structure and I drifted. Twice, structure gave me back my direction. Every program here is the system I needed and didn&apos;t have.
            </blockquote>
            <figcaption className="eyebrow mt-8">Nolan Langford · Founder</figcaption>
            <p className="mt-4 mb-0 text-[13px] tracking-[.04em]" style={{ color: "var(--color-muted)" }}>
              Master Resilience Trainer · Resiliency instructor · Builder of 27 programs.
            </p>
          </figure>
        </div>
      </section>

      <section aria-labelledby="proof" className="section wrap">
        <h2 id="proof" className="eyebrow eyebrow-dim">From the people in it</h2>
        <ul className="grid gap-8 mt-10 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
          {[1, 2, 3].map((n) => (
            <li key={n} className="rule-top pt-8">
              <p className="quote m-0 text-[24px] leading-snug">
                <span className="bracket">[TESTIMONIAL — PENDING MARCH 2027 COHORT]</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Independents />
    </>
  );
}
