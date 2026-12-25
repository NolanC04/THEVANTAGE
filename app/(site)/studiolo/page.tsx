import Link from "next/link";
import type { Metadata } from "next";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import type { AlmanacEntry } from "@/lib/types";
import { Desk, type Item } from "./Desk";

export const metadata: Metadata = { title: "Claim your Studiolo", description: "A personal library: your projects, notes, almanac entries, films and music, arranged your way." };
export const dynamic = "force-dynamic";

export default async function Studiolo() {
  const m = await currentMember();
  const [items, entries] = m
    ? await Promise.all([
        store().list<Item>("studiolo_items", { member_id: m.id }, { column: "position" }),
        store().list<AlmanacEntry>("almanac_entries", { member_id: m.id }),
      ])
    : [[], []];
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <p className="eyebrow">Your Studiolo</p>
      <h1 className="h2 mt-6">Claim your Studiolo.</h1>
      <p className="body mt-6 max-w-[36rem]">An empty room for your own work: projects, almanac entries, notes, films, videos and music, arranged your way. Only you can see it here.</p>
      {m ? (
        <Desk items={items} almanac={entries.map((e) => ({ key: `${e.program_slug}-${e.module_number}`, title: `${e.program_slug.toUpperCase()} ${e.module_number}: ${e.question}`, body: e.answer }))} />
      ) : (
        <Link className="btn-gold mt-8" href="/begin?next=/studiolo">Claim it with your email</Link>
      )}
    </section>
  );
}
