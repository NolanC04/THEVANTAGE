import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { programBySlug, tracklist } from "@/lib/content";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { PostButton } from "@/components/PostButton";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const p = await programBySlug(slug);
  if (!p) notFound();
  if (p.status === "published") redirect(`/programs/${p.slug}`); // out now: no preorder
  if (!p.preorder_open) notFound();
  return p;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return { title: `Preorder ${p.word}`, description: p.thesis ?? undefined, openGraph: { images: p.cover_url ? [p.cover_url] : [] } };
}

/** The program's paywall while it's in preorder. With a Stripe price set it charges; without one it takes a reservation, no charge. */
export default async function Preorder({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ done?: string }> }) {
  const { slug } = await params;
  const p = await load(slug);
  const [tracks, member, { done }] = await Promise.all([tracklist(p.id, true), currentMember(), searchParams]);
  const mine = member ? await store().get<{ status: string }>("preorders", { program_id: p.id, member_id: member.id }) : null;
  const priced = Boolean(p.preorder_price_id);

  return (
    <section className="wrap pt-[130px] md:pt-[150px] pb-[var(--section)] grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-14 md:gap-20 items-start">
      <div>
        {p.cover_url && (
          <div className="frame aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover_url} alt={p.cover_alt ?? ""} />
          </div>
        )}
        <h2 className="eyebrow mt-12 mb-0">The lineup · {tracks.length} modules</h2>
        <ol className="mt-5 p-0 list-none">
          {tracks.map((t) => (
            <li key={t.id} className="rule-top py-3 flex gap-5 items-baseline">
              <span className="text-[12px] tracking-[.2em] w-8 shrink-0" style={{ color: "var(--color-dim)" }}>{String(t.number).padStart(2, "0")}</span>
              <span className="title text-[20px]">{t.title}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="md:sticky md:top-[120px]">
        <p className="eyebrow">{p.family} · Preorder</p>
        <h1 className="display mt-5 leading-none" style={{ fontSize: "clamp(52px,7vw,96px)" }}>{p.word}</h1>
        {p.tagline && <p className="title italic text-[22px] mt-5 mb-0" style={{ color: "var(--color-gold)" }}>{p.tagline}</p>}
        {p.thesis && <p className="body mt-6">{/[.!?]$/.test(p.thesis) ? p.thesis : `${p.thesis}.`}</p>}
        <ul className="mt-8 p-0 list-none grid gap-2 text-[15px]" style={{ color: "var(--color-muted)" }}>
          <li>{tracks.length} self-paced modules, each with a lesson, a practice rep, a scenario and an Almanac entry</li>
          <li>Your Almanac for this program, private to you</li>
          <li>Modules open as they&apos;re released; you&apos;re notified at each one</li>
        </ul>
        <p className="title text-[34px] mt-10 mb-0">[NOLAN: preorder price]</p>

        <div className="mt-8">
          {done || mine ? (
            <p className="body m-0" role="status">
              {mine?.status === "paid" ? `You've preordered ${p.word}.` : `Your place in ${p.word} is reserved. No charge today; we'll email you when preorders open with a price.`}
            </p>
          ) : !member ? (
            <Link className="btn-gold" href={`/begin?next=${encodeURIComponent(`/programs/${p.slug}/preorder`)}`}>Sign in to preorder</Link>
          ) : (
            <PostButton endpoint="/api/preorder" body={{ slug: p.slug }} label={priced ? `Preorder ${p.word}` : `Reserve my place in ${p.word}`} />
          )}
        </div>
        {!priced && !mine && <p className="mt-4 mb-0 text-[13px]" style={{ color: "var(--color-dim)" }}>Reservations are free and hold your place until the price is set.</p>}
        <Link href="/programs" className="inline-block mt-10 text-[14px]">← All programs</Link>
      </div>
    </section>
  );
}
