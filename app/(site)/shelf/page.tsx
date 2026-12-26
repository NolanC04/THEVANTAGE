import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import Link from "next/link";
import type { Metadata } from "next";
import { UnderDevelopment } from "@/components/UnderDevelopment";
import { WORKS } from "./works";

export const metadata: Metadata = { title: "The Shelf", description: "Books and stories from The Vantage imprint." };

export const dynamic = "force-dynamic";

export default async function Shelf() {
  const book = await prices();
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <p className="eyebrow">The Vantage imprint</p>
      <h1 className="h2 mt-6">The Shelf.</h1>
      <ul className="list-none p-0 mt-12 grid gap-8" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(230px, 100%), 1fr))" }}>
        {WORKS.map((w) => {
          const cover = (
            <span className="flex flex-col justify-between" style={{ aspectRatio: "2 / 3", background: "#001F11", color: "#F2EEE3", border: "1px solid #C8A97E" }}>
              <span aria-hidden="true" />
              <UnderDevelopment label={w.status} />
              <span className="flex items-baseline justify-between gap-3 px-6">
                <span className="title text-[30px] leading-tight">{w.title}</span>
                {w.price && <span className="title text-[24px]" style={{ color: "#C8A97E" }}>{usd(book[w.price])}</span>}
              </span>
              <span className="mono text-[12px] p-6">NOLAN LANGFORD</span>
            </span>
          );
          return <li key={w.title}>{w.href ? <Link href={w.href} className="no-underline block">{cover}</Link> : cover}</li>;
        })}
      </ul>
    </section>
  );
}
