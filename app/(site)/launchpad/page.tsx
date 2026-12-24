import Link from "next/link";
import type { Metadata } from "next";
import lineupsJson from "@/content/aapex/lineups.json";
import bookletsJson from "@/content/aapex/booklets.json";
import { programBySlug, tracklist } from "@/lib/content";

export const metadata: Metadata = { title: "Launchpad", description: "AAPEX in eight lineups of three modules." };
export const dynamic = "force-dynamic";

const LINEUPS = (lineupsJson as { lineups: { n: number; name: string; hook: string; modules: number[] }[] }).lineups;
const TITLES = new Map((bookletsJson as { booklets: { n: number; title: string }[] }).booklets.map((b) => [b.n, b.title]));

/** Module numbers with a published lesson. Only these link; the rest would be a dead end. */
async function publishedNumbers() {
  const program = await programBySlug("aapex");
  if (!program || program.status !== "published") return new Set<number>();
  return new Set((await tracklist(program.id)).map((m) => m.number));
}

export default async function LaunchpadPage() {
  const open = await publishedNumbers();
  return (
    <div className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <p className="eyebrow">AAPEX · Launchpad</p>
      <h1 className="h2 mt-6 max-w-[18ch]">Eight lineups, three modules each.</h1>
      <p className="body mt-6 max-w-[36rem]">Pick a lineup, then work through its three modules.</p>
      <div className="flex flex-wrap gap-6 mt-8 items-center">
        <Link className="btn-gold" href="/cohort#apply">Apply for a seat</Link>
        <Link href="/cohort">See the calendar</Link>
        <Link href="/airman">Military class sign-in</Link>
      </div>
      <ol className="list-none p-0 mt-16 grid gap-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))" }}>
        {LINEUPS.map((l) => (
          <li key={l.n} className="rule-top pt-8">
            <p className="eyebrow">Lineup {l.n}</p>
            <h2 className="title text-[28px] mt-4 mb-0">{l.name}</h2>
            <p className="body mt-3 text-[16px]">{l.hook}</p>
            <ol className="list-none p-0 mt-4 mb-0">
              {l.modules.map((n) => {
                const label = `${String(n).padStart(2, "0")} · ${TITLES.get(n) ?? `Module ${n}`}`;
                return (
                  <li key={n} className="py-2 min-h-[44px] flex items-center">
                    {open.has(n) ? <Link href={`/programs/aapex/${n}`}>{label}</Link> : <span>{label}</span>}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
