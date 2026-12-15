import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { programBySlug, publishedPrograms } from "@/lib/content";
import { revealedReading } from "@/lib/almanac/service";
import { ReadingStory } from "@/components/almanac/ReadingStory";

export const metadata: Metadata = { title: "Your Almanac", robots: { index: false } };
export const dynamic = "force-dynamic";

// A member's own reading: one program, or "joint" for every completed program read together.
// Shown only to its owner, and only once revealed (program complete, or cohort graduated).
export default async function AlmanacReading({ params }: { params: Promise<{ scope: string }> }) {
  const { scope } = await params;
  const member = await currentMember();
  if (!member) redirect(`/begin?next=/account/almanac/${scope}`);
  const program = scope === "joint" ? null : await programBySlug(scope);
  if (scope !== "joint" && (!program || program.status !== "published")) notFound();
  const row = await revealedReading(member, scope);
  if (!row) {
    return (
      <section className="wrap pt-[150px] pb-[var(--section)] max-w-[760px]">
        <p className="eyebrow">The Almanac</p>
        <h1 className="h2 mt-6">Still being written.</h1>
        <p className="body mt-8">
          {program
            ? `Your ${program.word} Almanac opens when you finish the program, or when your cohort graduates.`
            : "Your joint Almanac opens when you finish a second program."}
        </p>
        <Link className="btn-line mt-8" href="/account#almanac">Back to your Almanac</Link>
      </section>
    );
  }
  const words = Object.fromEntries((await publishedPrograms()).map((p) => [p.slug, p.word]));
  return (
    <ReadingStory
      reading={row.reading}
      title={program?.word ?? "Across your programs"}
      words={words}
      cover={program?.cover_url ? { url: program.cover_url, alt: program.cover_alt ?? "" } : { url: "/images/paintings/ridge-first-light.jpg", alt: "A figure watching sunrise from a ridge" }}
      date={new Date(row.revealed_at!).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}
    />
  );
}
