"use client";
import { useEffect, useRef, useState } from "react";

export interface Scene { key: string; place: string; value: string; line: string; alt: string }

const V = "/images/vantage-points/";
const mono = "mono text-[13px] tracking-[.12em] m-0";

/**
 * "Any circumstance can be a vantage point": the stage pins while you scroll, and each
 * stretch of scroll turns to the next circumstance, its line laid over the image.
 * With reduced motion it falls back to a still grid.
 */
export function VantagePoints({ scenes }: { scenes: Scene[] }) {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (still) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const span = r.height - window.innerHeight;
        const p = span > 0 ? Math.min(Math.max(-r.top / span, 0), 0.9999) : 0;
        setI(Math.floor(p * scenes.length));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [still, scenes.length]);

  const jump = (n: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((n + 0.5) / scenes.length) * span, behavior: "smooth" });
  };

  const heading = (
    <div className="flex flex-col gap-3">
      <p className={mono} style={{ color: "#C8A97E" }}>SHEET 04 · VANTAGE POINTS</p>
      <h2 id="points-h" className="m-0 font-medium text-[clamp(36px,4.6vw,58px)] leading-[1.04]">Any circumstance can be a vantage point.</h2>
      <p className="m-0 text-[clamp(18px,1.7vw,21px)] leading-[1.5]" style={{ color: "#D9D3C2" }}>It&apos;s not where you are. It&apos;s how you see it.</p>
    </div>
  );

  if (still) {
    return (
      <section aria-labelledby="points-h" style={{ background: "#0B2E1F", color: "#F2EEE3" }}>
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-20 flex flex-col gap-10">
          {heading}
          <ul className="list-none m-0 p-0 grid gap-3 grid-cols-2 md:grid-cols-4">
            {scenes.map((s) => (
              <li key={s.key} className="relative overflow-hidden" style={{ outline: "1px solid #A8842C", outlineOffset: -4 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${V}${s.key}.jpg`} alt={s.alt} loading="lazy" className="block w-full object-cover" style={{ aspectRatio: "4 / 5" }} />
                <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(11,46,31,0) 45%, rgba(11,46,31,.92) 100%)" }} />
                <span className="absolute left-3 right-3 bottom-3 flex flex-col gap-0.5">
                  <span className="label text-[20px] tracking-[.05em]">{s.place}</span>
                  <span className="mono text-[11px] tracking-[.12em]" style={{ color: "#C8A97E" }}>A VANTAGE FOR {s.value.toUpperCase()}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  const s = scenes[i];
  return (
    <section ref={ref} aria-labelledby="points-h" className="relative" style={{ background: "#0B2E1F", color: "#F2EEE3", height: `${scenes.length * 65 + 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="mx-auto max-w-[1280px] h-full px-5 md:px-10 py-8 md:py-12 grid md:grid-cols-[1fr_minmax(0,520px)] gap-6 md:gap-14 items-center content-center">
          <div className="flex flex-col gap-6 md:gap-8">
            {heading}
            <ol className="list-none m-0 p-0 hidden md:grid grid-cols-2 gap-x-6 gap-y-1">
              {scenes.map((x, n) => (
                <li key={x.key}>
                  <button type="button" onClick={() => jump(n)} aria-current={n === i ? "step" : undefined} className="w-full text-left bg-transparent border-0 p-0 min-h-[40px] flex items-center gap-3 cursor-pointer label text-[18px] tracking-[.05em]" style={{ color: n === i ? "#F2EEE3" : "#7E9A8B" }}>
                    <span aria-hidden="true" className="inline-block h-[2px] transition-all duration-300" style={{ width: n === i ? 28 : 12, background: n === i ? "#C8A97E" : "#3F5D4E" }} />
                    {x.place}
                  </button>
                </li>
              ))}
            </ol>
            <p className="m-0 text-center md:text-left mono text-[13px] tracking-[.28em]" style={{ color: "#C8A97E" }}>SEE IT · CHOOSE IT · MAKE IT A VANTAGE POINT</p>
          </div>

          <figure className="m-0 relative w-full max-w-[520px] justify-self-center" style={{ outline: "1px solid #A8842C", outlineOffset: 6 }}>
            <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4 / 5", maxHeight: "62svh" }}>
              {scenes.map((x, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={x.key}
                  src={`${V}${x.key}.jpg`}
                  alt={x.alt}
                  aria-hidden={n !== i}
                  loading={n < 2 ? "eager" : "lazy"}
                  className="absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-700 ease-out"
                  style={{ opacity: n === i ? 1 : 0, transform: n === i ? "scale(1)" : "scale(1.04)" }}
                />
              ))}
              <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(11,46,31,.35) 0%, rgba(11,46,31,0) 30%, rgba(11,46,31,0) 45%, rgba(11,46,31,.94) 100%)" }} />
              <span className="absolute top-4 left-4 mono text-[12px] tracking-[.14em] px-2.5 py-1" style={{ border: "1px solid #C8A97E", color: "#F2EEE3" }}>{s.place.toUpperCase()}</span>
              <span className="absolute top-4 right-4 mono text-[12px] tracking-[.14em]" style={{ color: "#C8A97E" }}>{String(i + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}</span>
              <figcaption key={s.key} className="absolute left-5 right-5 bottom-5 flex flex-col gap-2 vp-rise" aria-live="polite">
                <span className="italic text-[clamp(22px,2.4vw,30px)] leading-[1.2]">{s.line}</span>
                <span className="mono text-[12px] tracking-[.14em]" style={{ color: "#C8A97E" }}>A VANTAGE FOR {s.value.toUpperCase()}</span>
              </figcaption>
            </div>
          </figure>

          <div className="md:hidden flex justify-center gap-2" aria-hidden="true">
            {scenes.map((x, n) => <span key={x.key} className="h-[3px] transition-all duration-300" style={{ width: n === i ? 22 : 8, background: n === i ? "#C8A97E" : "#3F5D4E" }} />)}
          </div>
        </div>
      </div>
      <style>{`.vp-rise{animation:vpRise .6s ease-out both}@keyframes vpRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
