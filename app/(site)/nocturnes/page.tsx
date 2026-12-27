import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import { Gap } from "@/components/Gap";
import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";
import { UnderDevelopment } from "@/components/UnderDevelopment";
import { Formats } from "./Formats";

export const metadata: Metadata = { title: "Nocturnes, Volume One", description: "Thrillers and mystery embodying the Vantage philosophies through narratives." };

export const dynamic = "force-dynamic";

export default async function Nocturnes() {
  return (
    <section className="on-image" style={{ background: "#111111", color: "#EDEDED" }}>
      <div className="mx-auto max-w-[1280px] px-5 md:px-10 py-16 md:py-24 grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-14 md:gap-20 items-start">
        <div className="flex flex-col gap-6 min-w-0">
          <div className="w-full max-w-[440px] flex flex-col gap-[18px] p-6 box-border" style={{ aspectRatio: "2 / 3", background: "#0D0D0D", border: "1px solid #3A3A3A", boxShadow: "0 30px 50px -30px #000" }}>
            <div className="flex-1 min-h-0 p-1.5 flex" style={{ border: "1px solid #6A6A6A" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/paintings/stone-steps-lit-doorway.jpg" alt="Cover plate: stone steps rising to a lit doorway, in black and white" className="w-full h-full object-cover" style={{ filter: "grayscale(1)" }} />
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-[32px] sm:text-[44px] tracking-[.16em] leading-none">NOCTURNES</span>
              <span className="text-[15px] tracking-[.3em]" style={{ color: "#BDBDBD" }}>VOLUME ONE</span>
              <span className="text-[16px] tracking-[.12em]">NOLAN LANGFORD</span>
            </div>
          </div>
          <dl className="grid grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-3 m-0 w-full max-w-[440px] [&_dd]:break-words">
            <dt className="mono text-[12px] tracking-[.1em]" style={{ color: "#A8A8A8" }}>STORIES</dt><dd className="m-0 text-[18px]">9</dd>
            <dt className="mono text-[12px] tracking-[.1em]" style={{ color: "#A8A8A8" }}>PLATES</dt><dd className="m-0 text-[18px]">Black and white: places and artifacts</dd>
            <dt className="mono text-[12px] tracking-[.1em]" style={{ color: "#A8A8A8" }}>RELEASE</dt><dd className="m-0 text-[18px]"><Gap className="" fallback="Coming soon">[NOLAN: release date]</Gap></dd>
          </dl>
        </div>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <UnderDevelopment />
            <p className="mono text-[13px] tracking-[.12em] m-0" style={{ color: "#A8A8A8" }}>NOCTURNES · VOLUME ONE</p>
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
              <h1 className="m-0 font-medium text-[clamp(48px,6vw,72px)] leading-none">Nocturnes.</h1>
              <span className="title text-[36px]">{usd((await prices()).nocturnes)}</span>
            </div>
            <p className="m-0 text-[22px] leading-[1.55]" style={{ color: "#CFCFCF" }}>Thrillers and mystery embodying the Vantage philosophies through narratives.</p>
          </div>
          <Formats price={usd((await prices()).nocturnes)} />
          <div className="flex flex-col gap-3">
            <p className="m-0 text-[18px]" style={{ color: "#CFCFCF" }}>Ordering opens at release. Leave your email and we&apos;ll tell you the day it does.</p>
            <ActionForm endpoint="/api/subscribe" submit="Tell me when it's out" success="Check your inbox to confirm." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
          </div>
          <div className="flex gap-3.5 items-start pt-6" style={{ borderTop: "1px solid #3A3A3A" }}>
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" className="shrink-0"><circle cx="14" cy="14" r="12" fill="none" stroke="#EDEDED" strokeWidth="1.8" /><path d="M8 14 L12.5 18.5 L20 10" fill="none" stroke="#EDEDED" strokeWidth="2" /></svg>
            <div className="flex flex-col gap-1">
              <span className="label text-[17px]">After you buy</span>
              <span className="text-[18px]" style={{ color: "#CFCFCF" }}>Nocturnes appears on your shelf. The printed copy ships separately.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
