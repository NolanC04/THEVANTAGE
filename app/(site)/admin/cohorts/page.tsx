import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { programBySlug, tracklist } from "@/lib/content";
import { releasedModules } from "@/lib/almanac/service";
import { CohortControls } from "@/components/almanac/CohortControls";
import type { Cohort, Purchase } from "@/lib/types";

export const metadata = { title: "Cohorts", robots: { index: false } };
export const dynamic = "force-dynamic";

// The walk-through: release a cohort's modules as it reaches them, then graduate it.
// Graduation computes each member's reading on the server; this page never shows one.
export default async function AdminCohorts() {
  const m = await currentMember();
  if (!m) redirect("/begin?next=/admin/cohorts");
  if (!isAdmin(m)) return <section className="wrap pt-[150px] pb-24"><p className="body">This page is for the author of record only.</p></section>;
  const cohorts = await store().list<Cohort>("cohorts");
  const rows = await Promise.all(
    cohorts.map(async (c) => {
      const program = await programBySlug(c.program_slug);
      const [mods, released, seats] = await Promise.all([
        program ? tracklist(program.id) : Promise.resolve([]),
        releasedModules(c.id),
        store().list<Purchase>("purchases", { kind: "cohort", cohort_id: c.id, status: "paid" }),
      ]);
      return { c, word: program?.word ?? c.program_slug, mods, released, members: seats.length };
    }),
  );
  return (
    <section className="wrap pt-[150px] pb-[var(--section)]">
      <p className="eyebrow">Admin</p>
      <h1 className="h2 mt-6">Cohorts</h1>
      <p className="body mt-4 max-w-[44rem]">Release each module when the cohort reaches it. Members&apos; Almanacs are written in the background and open together at graduation. You never see a member&apos;s reading.</p>
      {rows.length === 0 && <p className="body rule-top pt-6 mt-10">No cohorts yet.</p>}
      {rows.map(({ c, word, mods, released, members }) => (
        <div key={c.id} className="rule-top pt-8 mt-14">
          <p className="eyebrow">{word} · {members} seat{members === 1 ? "" : "s"} taken · {released.length} of {mods.length} released</p>
          <h2 className="h2-sm mt-4">{c.name}</h2>
          <CohortControls cohortId={c.id} modules={mods.map((t) => ({ n: t.number, title: t.title }))} released={released} graduated={Boolean(c.graduated_at)} />
        </div>
      ))}
    </section>
  );
}
