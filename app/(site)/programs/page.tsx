import type { Metadata } from "next";
import { circuitPrograms } from "@/lib/content";
import { prices } from "@/lib/price-book";
import { programPrice } from "@/lib/prices";
import { ProgramCircuit } from "@/components/ProgramCircuit";

export const metadata: Metadata = { title: "Program Library", description: "Every program is a narrative journey: one word, its modules in order, and an Almanac that carries across all of them." };
export const dynamic = "force-dynamic";

export default async function ProgramsIndex() {
  const [all, book] = await Promise.all([circuitPrograms(), prices()]);
  const cards = all.map((c) => ({ ...c, price: programPrice(book, c.slug, c.tracks.length) }));
  return (
    <div className="pt-14 md:pt-20 pb-[var(--section)]">
      <section className="wrap">
        <p className="eyebrow">Sheet 01 · The Program Library</p>
        <h1 className="display mt-6 max-w-[14ch]" style={{ fontSize: "clamp(44px,6vw,80px)" }}>Choose your next program.</h1>
        <p className="body mt-6 max-w-[36rem]">Start with AAPEX for a free first module, or choose a skill to practice. Swipe through the programs to compare outcomes, lessons and prices. Your private Almanac carries across every program.</p>
      </section>
      <div className="mt-16">
        {cards.length ? (
          <ProgramCircuit cards={cards} />
        ) : (
          <p className="wrap body">Programs are in the studio.</p>
        )}
      </div>
    </div>
  );
}
