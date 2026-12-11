import Link from "next/link";
import type { Metadata } from "next";
import { publishedLibrary, publishedPrograms, tracklist, allPrograms } from "@/lib/content";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { LIBRARY_KINDS, type LibraryKind } from "@/lib/types";
import { FavoriteButton } from "@/components/FavoriteButton";

export const metadata: Metadata = { title: "Library", description: "Every module, video, article, book and skill sheet from The Vantage, with what's yours kept at the top." };
export const dynamic = "force-dynamic";

type Fav = { kind: "item" | "module" | "program" | "framework"; ref: string; at: string };

/**
 * The Library: individual modules, videos and articles, books and the rest, one shelf each.
 * A signed-in member's own pieces (preordered narrative journeys and anything favorited) sit at the top.
 */
// Pieces announced elsewhere on the site that aren't on the shelf yet; each links to its own page.
const COMING = [
  {
    kind: "book" as LibraryKind,
    label: "Book",
    title: "Nocturnes, Volume One",
    summary: "Nine short stories drawn from dreams, with black-and-white plates of the places and artifacts in them.",
    href: "/nocturnes",
    cover: "/images/paintings/stone-steps-lit-doorway.jpg",
    alt: "Cover plate: stone steps rising to a lit doorway, in black and white",
  },
];

export default async function Library({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const showModules = !type || type === "module";
  const active = LIBRARY_KINDS.find((k) => k.kind === type)?.kind as LibraryKind | undefined;
  const member = await currentMember();
  const [allItems, programs, everyProgram, favs, preorders] = await Promise.all([
    publishedLibrary(),
    publishedPrograms(),
    member ? allPrograms() : Promise.resolve([]),
    member ? store().list<Fav>("favorites", { member_id: member.id }) : Promise.resolve([] as Fav[]),
    member ? store().list<{ program_id: string; status: string }>("preorders", { member_id: member.id }) : Promise.resolve([]),
  ]);
  const items = allItems.filter((i) => (type === "module" ? false : !active || i.kind === active));
  const moduleShelves = showModules ? await Promise.all(programs.map(async (p) => ({ p, mods: await tracklist(p.id) }))) : [];
  const isFav = (kind: Fav["kind"], ref: string) => favs.some((f) => f.kind === kind && f.ref === ref);

  // Yours: preordered journeys first, then favorites newest first.
  const owned = preorders.filter((x) => x.status !== "cancelled").map((x) => everyProgram.find((p) => p.id === x.program_id)).filter(Boolean);
  const allMods = showModules ? moduleShelves : await Promise.all(programs.map(async (p) => ({ p, mods: await tracklist(p.id) })));
  type Shelf = { key: string; href: string; label: string; title: string; sub: string | null };
  // Yours populates only from what was bought. Kept (favorites) is its own row and never counts as owned.
  const yours: Shelf[] = owned.map((p) => ({ key: `o-${p!.id}`, href: p!.status === "published" ? `/programs/${p!.slug}` : `/programs/${p!.slug}/preorder`, label: p!.status === "published" ? "Yours" : "Preordered", title: p!.word, sub: p!.tagline }));
  const kept = [...favs].sort((a, b) => b.at.localeCompare(a.at)).map((f) => {
      if (f.kind === "item") { const i = allItems.find((x) => x.id === f.ref); return i && { key: `f-${f.ref}`, href: `/library/${i.slug}`, label: `Favorite · ${LIBRARY_KINDS.find((k) => k.kind === i.kind)?.label ?? ""}`, title: i.title, sub: i.summary }; }
      if (f.kind === "module") { const [slug, n] = f.ref.split("#"); const sh = allMods.find((s) => s.p.slug === slug); const m = sh?.mods.find((x) => x.number === Number(n)); return m && { key: `f-${f.ref}`, href: `/programs/${slug}/${n}`, label: `Favorite · ${sh!.p.word} module ${String(m.number).padStart(2, "0")}`, title: m.title, sub: null }; }
      if (f.kind === "program") { const p = everyProgram.find((x) => x.slug === f.ref); return p && { key: `f-${f.ref}`, href: `/programs/${p.slug}`, label: "Favorite · Narrative journey", title: p.word, sub: p.tagline }; }
      return null;
    }).filter(Boolean) as Shelf[];

  const tab = (href: string, label: string, on: boolean) => (
    <Link key={href} href={href} aria-current={on ? "page" : undefined} style={{ color: on ? "var(--color-gold)" : "var(--color-muted)" }}>{label}</Link>
  );

  return (
    <div className="pt-14 md:pt-20">
      <section className="relative overflow-hidden">
        <div className="wrap grid md:grid-cols-2 gap-12 items-end">
          <div>
            <p className="eyebrow">The Library</p>
            <h1 className="h2 mt-6">Every module, video, article and book, on one shelf.</h1>
            <p className="body mt-6 max-w-[30rem]">Take a single module, watch a talk, read an article. What you&apos;ve bought or kept sits at the top.</p>
            <div className="flex flex-wrap gap-6 mt-8 items-center">
              {member ? <Link href="/account" className="btn-gold">Open your library</Link> : <Link href="/begin?next=/library" className="btn-gold">Sign in</Link>}
              <Link href="/join">Join for $29 a month</Link>
            </div>
          </div>
          <div className="frame aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/paintings/open-book-quill.jpg" alt="An open book with a quill resting across its pages" />
          </div>
        </div>
      </section>

      {member && (
        <section className="sheet mt-20" aria-labelledby="yours-h">
          <div className="wrap py-14 md:py-16">
            <p className="sheet-label">Yours · Bought</p>
            <h2 id="yours-h" className="h2-sm mt-4">Your shelf</h2>
            {yours.length === 0 ? (
              <p className="mt-6 mb-0">Nothing bought yet. What you buy or preorder lands here, ready to open. {kept.length === 0 && "Tap the star on any piece below to keep it for later."}</p>
            ) : (
              <ul className="grid mt-8 p-0 list-none sheet-rule" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))" }}>
                {yours.map((y) => (
                  <li key={y.key} className="sheet-rule-faint">
                    <Link href={y.href} className="block no-underline py-5 pr-6">
                      <span className="sheet-label">{y.label}</span>
                      <span className="title block text-[24px] mt-2">{y.title}</span>
                      {y.sub && <span className="block mt-1 text-[15px]" style={{ color: "var(--color-ink-muted)" }}>{y.sub}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {kept.length > 0 && (
              <>
                <p className="sheet-label mt-12">Kept · Starred for later</p>
                <ul className="grid mt-4 p-0 list-none sheet-rule" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))" }}>
                  {kept.map((y) => (
                    <li key={y.key} className="sheet-rule-faint">
                      <Link href={y.href} className="block no-underline py-5 pr-6">
                        <span className="sheet-label">{y.label}</span>
                        <span className="title block text-[24px] mt-2">{y.title}</span>
                        {y.sub && <span className="block mt-1 text-[15px]" style={{ color: "var(--color-ink-muted)" }}>{y.sub}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      <section className="wrap section" aria-labelledby="shelf">
        <h2 id="shelf" className="h2-sm">The shelf</h2>
        <nav aria-label="Filter by type" className="flex flex-wrap gap-x-8 gap-y-3 mt-8 text-[14px] tracking-[.04em]">
          {tab("/library", "All", !type)}
          {tab("/library?type=module", "Modules", type === "module")}
          {LIBRARY_KINDS.map((k) => tab(`/library?type=${k.kind}`, k.label, active === k.kind))}
          <Link href="/library/frameworks" style={{ color: "var(--color-muted)" }}>Catalyst Catalogue →</Link>
        </nav>

        {showModules && moduleShelves.some((s) => s.mods.length) && (
          <div className="mt-12">
            {moduleShelves.filter((s) => s.mods.length).map(({ p, mods }) => (
              <div key={p.id} className="rule-top pt-8 mt-10 first:mt-0">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="title text-[28px] m-0">{p.word} <span className="text-[15px]" style={{ color: "var(--color-muted)" }}>· {mods.length} module{mods.length === 1 ? "" : "s"}</span></h3>
                  <Link href={`/programs/${p.slug}`} className="text-[14px]">The whole journey →</Link>
                </div>
                <ul className="grid gap-x-6 gap-y-2 mt-6 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))" }}>
                  {mods.map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-3 border-b border-[var(--color-rule)]">
                      <Link href={`/programs/${p.slug}/${m.number}`} className="no-underline flex items-baseline gap-4 py-3 min-w-0" style={{ color: "var(--color-text)" }}>
                        <span className="text-[12px] tracking-[.2em] shrink-0" style={{ color: "var(--color-dim)" }}>{String(m.number).padStart(2, "0")}</span>
                        <span className="title text-[20px] truncate">{m.title}</span>
                      </Link>
                      <FavoriteButton kind="module" refId={`${p.slug}#${m.number}`} on={isFav("module", `${p.slug}#${m.number}`)} label={m.title} signedIn={Boolean(member)} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {type !== "module" && (() => {
          const coming = COMING.filter((c) => !active || c.kind === active);
          if (items.length === 0 && coming.length === 0)
            return <p className="body mt-12 rule-top pt-8">Nothing on this shelf yet. New pieces arrive as Nolan releases them from the studio.</p>;
          return (
            <ul className="grid gap-x-8 gap-y-14 mt-14 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))" }}>
              {items.map((i) => (
                <li key={i.id}>
                  <Link href={`/library/${i.slug}`} className="no-underline" style={{ color: "var(--color-text)" }}>
                    {i.cover_url && (
                      <div className="frame aspect-[4/3]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={i.cover_url} alt={i.cover_alt ?? ""} loading="lazy" />
                      </div>
                    )}
                    <p className="eyebrow mt-5 text-[11px]">{LIBRARY_KINDS.find((k) => k.kind === i.kind)?.label}{i.tier_required === "library" ? " · Members" : ""}</p>
                    <p className="title text-[26px] mt-2 mb-0">{i.title}</p>
                    {i.summary && <p className="body mt-2 mb-0 text-[15px]">{i.summary}</p>}
                  </Link>
                  <FavoriteButton kind="item" refId={i.id} on={isFav("item", i.id)} label={i.title} signedIn={Boolean(member)} />
                </li>
              ))}
              {coming.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="no-underline" style={{ color: "var(--color-text)" }}>
                    <div className="frame aspect-[4/3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.cover} alt={c.alt} loading="lazy" style={{ filter: "grayscale(1)" }} />
                    </div>
                    <p className="eyebrow mt-5 text-[11px]">{c.label} · Coming</p>
                    <p className="title text-[26px] mt-2 mb-0">{c.title}</p>
                    <p className="body mt-2 mb-0 text-[15px]">{c.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          );
        })()}
      </section>
    </div>
  );
}
