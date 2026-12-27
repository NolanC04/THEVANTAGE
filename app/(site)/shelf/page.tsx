import { StoneCover, stoneTitle } from "./StoneCover";
import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import Link from "next/link";
import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";
import { UnderDevelopment } from "@/components/UnderDevelopment";
import { Book3D } from "./Book3D";
import { WORKS } from "./works";

export const metadata: Metadata = { title: "The Shelf", description: "Explore The Narrative Vantage with A Load-Bearing Upbringing, Nocturnes Volume One and The Spirit of Stone." };

export const dynamic = "force-dynamic";

export default async function Shelf() {
  const book = await prices();
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <p className="eyebrow">The Vantage imprint · First editions</p>
      <h1 className="h2 mt-6">The Shelf.</h1>
      <div className="vshelf mt-12 flex flex-col gap-16">
        {WORKS.map((w) => (
          <article key={w.slug} id={w.slug} className="scroll-mt-28 rule-top pt-10 grid md:grid-cols-2 gap-10 items-center">
            <div className="text-center"><Book3D work={w} /></div>
            <div className="flex flex-col gap-4">
              <UnderDevelopment label={w.status} />
              <div className="flex items-baseline justify-between gap-4 flex-wrap">
                <h2 className="m-0 title text-[36px] leading-tight">{w.title}</h2>
                <span className="title text-[28px]">{usd(book[w.price])}</span>
              </div>
              <p className="m-0 text-[20px] italic">{w.head}</p>
              {w.body.map((t) => <p key={t} className="body m-0">{t}</p>)}
              {w.href && <p className="m-0"><Link href={w.href}>More on Nocturnes</Link></p>}
            </div>
          </article>
        ))}
        <article id="spirit-of-stone" className="scroll-mt-28 rule-top pt-10 grid md:grid-cols-2 gap-10 items-center">
          <div className="mx-auto w-[min(62vw,270px)]"><StoneCover /></div>
          <div>
            <p className="eyebrow">The Narrative Vantage · Series III</p>
            <h2 className="title text-[36px] leading-tight">{stoneTitle}</h2>
            <a className="btn-line" href="#updates">Get publication updates</a>
          </div>
        </article>
      </div>
      <div id="updates" className="scroll-mt-28 rule-top mt-16 pt-10 max-w-[520px]">
        <p className="body mt-0">Leave your email and we&apos;ll tell you when the books come out.</p>
        <ActionForm endpoint="/api/subscribe" submit="Tell me when it's out" success="Check your inbox to confirm." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
      </div>
    </section>
  );
}
