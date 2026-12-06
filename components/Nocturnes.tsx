import Link from "next/link";

/**
 * Home-page ad for Nocturnes, Volume One. Black and white by rule: the series is illustrated with
 * places and artifacts only, never people. Set PLATE to an exported plate (e.g. /images/nocturnes/plate-01.jpg)
 * once it's in public/images; until then the frame shows a labeled gap instead of stand-in art.
 */
const PLATE: { src: string; alt: string } | null = null;
const STORE_URL: string | null = null; // [NOLAN: Amazon listing URL once Volume One is live]

export function Nocturnes() {
  return (
    <section aria-labelledby="nocturnes-h" className="nocturnes sheet">
      <div className="wrap grid md:grid-cols-2 gap-12 md:gap-20 items-center py-24 md:py-36">
        <div className="nocturnes-plate aspect-[4/5]">
          {PLATE ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PLATE.src} alt={PLATE.alt} loading="lazy" />
          ) : (
            <p className="m-0 text-[13px] tracking-[.12em] uppercase">[NOLAN: Nocturnes plate, black and white, place or artifact]</p>
          )}
        </div>
        <div>
          <p className="nocturnes-eyebrow">Sheet 03 · New from Nolan Langford · Short stories</p>
          <h2 id="nocturnes-h" className="display mt-6 text-[clamp(52px,7vw,104px)] leading-none">Nocturnes</h2>
          <p className="title mt-4 mb-0 text-[clamp(22px,2.4vw,30px)] font-light">Volume One</p>
          <p className="body mt-8 max-w-[32rem]">
            Nine stories carried out of sleep and set down whole. Places that shouldn&apos;t hold together, and do. Objects that remember more than the people who left them.
          </p>
          <p className="mt-6 mb-0 text-[14px] tracking-[.04em]">A printed, bound collection. [NOLAN: release date]</p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5 mt-10">
            {STORE_URL ? (
              <a className="nocturnes-btn" href={STORE_URL}>Order the book</a>
            ) : (
              <Link className="nocturnes-btn" href="/newsletter">Hear when it&apos;s out</Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
