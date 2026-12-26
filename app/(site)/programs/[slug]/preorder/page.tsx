import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { programBySlug, tracklist, stationOf, publicText } from "@/lib/content";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { UnderDevelopment } from "@/components/UnderDevelopment";
import { programPrice } from "@/lib/prices";
import { prices } from "@/lib/price-book";
import { env } from "@/lib/env";
import { PostButton } from "@/components/PostButton";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const p = await programBySlug(slug);
  if (!p) notFound();
  if (p.status === "published") redirect(`/programs/${p.slug}`); // out now: no preorder
  return { ...p, thesis: publicText(p.thesis, p.slug), tagline: publicText(p.tagline, p.slug) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return { title: `Preorder ${p.word}`, description: p.thesis ?? undefined, openGraph: { images: p.cover_url ? [p.cover_url] : [] } };
}

/** The program's paywall while it's in preorder. With payments on it charges the advertised price; without them it takes a reservation, no charge. */
export default async function Preorder({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ done?: string }> }) {
  const { slug } = await params;
  const p = await load(slug);
  const [tracks, member, { done }] = await Promise.all([tracklist(p.id, true), currentMember(), searchParams]);
  const mine = member ? await store().get<{ status: string }>("preorders", { program_id: p.id, member_id: member.id }) : null;
  const price = programPrice(await prices(), p.slug, tracks.length);
  const priced = Boolean(env.stripeSecret && price);

  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-14 md:gap-20 items-start">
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
              <span className="w-8 shrink-0" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-dim)" }}>{String(t.number).padStart(2, "0")}</span>
              <span className="title text-[20px]">{t.title}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="md:sticky md:top-[120px]">
        <div className="mb-6"><UnderDevelopment /></div>
        <p className="eyebrow">{stationOf(p.slug) ? `Station ${String(stationOf(p.slug)).padStart(2, "0")} · ` : ""}{p.family} · Preorder</p>
        <div className="flex flex-wrap items-baseline justify-between gap-4 mt-5">
          <h1 className="display m-0 leading-none" style={{ fontSize: "clamp(52px,7vw,96px)" }}>{p.word}</h1>
          {price && <span className="title text-[40px]">${price}</span>}
        </div>
        {p.tagline && <p className="title italic text-[22px] mt-5 mb-0" style={{ color: "var(--color-gold)" }}>{p.tagline}</p>}
        {p.thesis && <p className="body mt-6">{/[.!?]$/.test(p.thesis) ? p.thesis : `${p.thesis}.`}</p>}

        <div className="sheet mt-10 border border-[var(--color-ink)]">
          <div className="flex flex-wrap items-baseline justify-between gap-4 px-6 md:px-8 py-5 border-b border-[var(--color-ink)]">
            <p className="sheet-label">Order sheet · {p.word}</p>
            <p className="title text-[28px] m-0">{price ? `$${price}` : "Price announced before release"}</p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 m-0 px-6 md:px-8 py-6 text-[15px]">
            <dt className="sheet-label pt-1">Modules</dt><dd className="m-0">{tracks.length}, self-paced</dd>
            <dt className="sheet-label pt-1">Each holds</dt><dd className="m-0">A lesson, a practice rep, a scenario and an Almanac entry</dd>
            <dt className="sheet-label pt-1">Almanac</dt><dd className="m-0">Private to you; facilitators and admins can&apos;t open it</dd>
            <dt className="sheet-label pt-1">Opens</dt><dd className="m-0">Module by module as each is released; you&apos;re emailed at each one</dd>
          </dl>
          <div className="px-6 md:px-8 pb-8 grid gap-3">
            {mine?.status === "paid" ? (
              <p className="m-0 text-[16px]" role="status"><span className="stamp mr-3" style={{ color: "var(--color-field)" }}>Paid</span>You&apos;ve preordered {p.word}.</p>
            ) : !member ? (
              <Link className="btn-ink" href={`/begin?next=${encodeURIComponent(`/programs/${p.slug}/preorder`)}`}>Sign in to preorder</Link>
            ) : (
              <>
                {(done || mine) && (
                  <p className="m-0 text-[16px]" role="status">
                    <span className="stamp mr-3" style={{ color: "var(--color-field)" }}>Reserved</span>
                    Your place in {p.word} is held. {priced ? "Pay now or when it opens." : "No charge today; we'll email you when checkout opens."}
                  </p>
                )}
                {priced && <PostButton endpoint="/api/preorder" body={{ slug: p.slug, mode: "pay" }} label="Preorder and pay" variant="ink" />}
                {!mine && !done && (
                  <PostButton endpoint="/api/preorder" body={{ slug: p.slug, mode: "reserve" }} label={priced ? "Reserve now, pay when it opens" : `Reserve my place in ${p.word}`} variant={priced ? "ink-line" : "ink"} />
                )}
              </>
            )}
            {!priced && !mine && <p className="m-0 text-[13px]" style={{ color: "var(--color-ink-muted)" }}>Reservations are free and hold your place until checkout opens.</p>}
          </div>
        </div>
        <Link href="/programs" className="inline-block mt-10 text-[14px]">← All programs</Link>
      </div>
    </section>
  );
}
