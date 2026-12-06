import Link from "next/link";

const P = "/images/paintings/";
/** The method's three titles, the public names of the three phases (Reflection, Revelation, Resolve). */
const SET = [
  { t: "Reflection", line: "Read the lesson and write your answer in the Almanac, the private book only you can open.", src: P + "candle-on-stone.jpg", alt: "A single candle burning on a stone in darkness" },
  { t: "Revelation", line: "The practice rep and the scenario show what you actually do, not what you meant to do.", src: P + "iron-key-on-marble.jpg", alt: "An ornate iron key resting on dark veined marble" },
  { t: "Resolve", line: "Decide what changes, record it, and carry it into the next module.", src: P + "mountain-path-golden-peaks.jpg", alt: "A mountain path winding toward golden peaks" },
];
/** The offering package: what every program on The Vantage is built from (The Art of the Program). */
const PACKAGE = [
  ["A narrative journey", "One word and one thesis, told across its modules in order, each with its own painting."],
  ["Every module", "A lesson, a practice rep, a scenario and an Almanac entry."],
  ["GENE", "Reads the reasoning behind your answers and asks the one question that exposes it."],
  ["The Almanac", "Private to you. Your reading opens when you finish the program."],
  ["The Dome", "Your profile: the circumstances you were handed and the vision you chose."],
  ["Before and after", "A baseline when you start and a two-minute check after every module, so you can see what moved."],
  ["The Catalyst Catalogue", "The frameworks and philosophy behind it all, open as quick standalone studies."],
];
const WAYS = [
  ["Self-paced", "In the Library, one module or a whole journey.", "/library"],
  ["Live", "In a ten-week cohort with a small group.", "/cohort"],
  ["Facilitated", "Licensed for your people, run by your facilitators.", "/organizations"],
];

export function ArtOfTheProgram() {
  return (
    <>
      <section id="art" aria-labelledby="art-h" className="section wrap">
        <div className="rule-top flex flex-wrap items-baseline justify-between gap-6 pt-8">
          <div>
            <p className="eyebrow">The Art of the Program</p>
            <h2 id="art-h" className="h2-sm mt-4">Every module moves the same way.</h2>
          </div>
          <Link href="/programs" className="text-[14px] tracking-[.04em]">See the programs →</Link>
        </div>
        <div className="grid gap-8 mt-14" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))" }}>
          {SET.map((s, i) => (
            <div key={s.t}>
              <div className="frame aspect-[3/4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.alt} loading="lazy" />
              </div>
              <p className="eyebrow mt-7">{["I", "II", "III"][i]}</p>
              <p className="title mt-2.5 mb-0 text-[34px]">{s.t}</p>
              <p className="body mt-2 mb-0 text-[16px]">{s.line}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="pkg-h" className="sheet">
        <div className="wrap py-20 md:py-28 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-12 lg:gap-20 items-start">
          <div>
            <p className="sheet-label">Sheet 01 · The offering</p>
            <h2 id="pkg-h" className="h2 mt-5">What every program is built from.</h2>
            <p className="body mt-6 mb-0 max-w-[30rem]">One standard, the same in every narrative journey, whichever way you take it.</p>
            <ul className="mt-10 p-0 list-none sheet-rule">
              {WAYS.map(([t, d, href]) => (
                <li key={t} className="sheet-rule-faint">
                  <Link href={href} className="flex flex-wrap items-baseline justify-between gap-3 py-4 no-underline">
                    <span className="title text-[24px]">{t}</span>
                    <span className="text-[15px]" style={{ color: "var(--color-ink-muted)" }}>{d}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <dl className="m-0 sheet-rule">
            {PACKAGE.map(([t, d], i) => (
              <div key={t} className="grid grid-cols-[44px_minmax(0,1fr)] md:grid-cols-[44px_220px_minmax(0,1fr)] gap-x-4 gap-y-1 py-5 sheet-rule-faint">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink-muted)", paddingTop: 6 }}>{String(i + 1).padStart(2, "0")}</span>
                <dt className="title text-[24px]">{t}</dt>
                <dd className="m-0 text-[16px] col-start-2 md:col-start-3" style={{ color: "var(--color-ink-muted)" }}>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
