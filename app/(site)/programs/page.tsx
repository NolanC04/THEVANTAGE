import type { Metadata } from "next";
import { circuitPrograms } from "@/lib/content";
import { ProgramCircuit } from "@/components/ProgramCircuit";

export const metadata: Metadata = { title: "Programs", description: "Every program is a narrative journey: one word, its modules in order, and an Almanac that carries across all of them." };
export const dynamic = "force-dynamic";

export default async function ProgramsIndex() {
  const cards = await circuitPrograms();
  return (
    <div className="pt-[120px] md:pt-[150px] pb-[var(--section)]">
      <section className="wrap">
        <p className="eyebrow">The programs</p>
        <h1 className="display mt-6 max-w-[14ch]" style={{ fontSize: "clamp(44px,6vw,88px)" }}>Each one a word. Each word a narrative journey.</h1>
        <p className="body mt-8 max-w-[36rem]">A program is a narrative journey: one word, told across its modules in order, with your Almanac carried through every one. Turn the circuit to look through them; choose one to preorder.</p>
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
