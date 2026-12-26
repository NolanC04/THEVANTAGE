import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { surveyFor } from "@/lib/module-survey";
import { SHIFT_ITEMS, MIN_GROUP, impactByModule, audience, type Intake, type FeedbackRow } from "@/lib/feedback";

export const metadata = { title: "Insights", robots: { index: false } };
export const dynamic = "force-dynamic";

const f = (x: number | null | undefined, signed = false) => (x == null ? "—" : `${signed && x > 0 ? "+" : ""}${x.toFixed(1)}`);

/**
 * Who the members are and what each piece of material moved, in group numbers only (Decision Rule: Data).
 * Civilian rows only; the military segment's live on its own Impact page and never mix in here.
 */
export default async function Insights() {
  const m = await currentMember();
  if (!m) redirect("/begin?next=/admin/insights");
  if (!isAdmin(m)) return <section className="wrap pt-14 md:pt-20 pb-24"><p className="body">This page is for the author of record only.</p></section>;
  const db = store();
  const [intakes, fb] = await Promise.all([
    db.list<Intake & { member_id: string }>("intake"),
    db.list<FeedbackRow & { member_id: string }>("feedback"),
  ]);
  const a = audience(intakes);
  const impact = impactByModule(new Map(intakes.map((i) => [i.member_id, i.ratings])), fb.map((r) => ({ ...r, who: r.member_id })));
  return (
    <div className="pt-14">
      <section className="wrap pb-10">
        <p className="eyebrow"><Link href="/admin" className="no-underline">Admin</Link> · Insights</p>
        <h1 className="h2 mt-5">Who&apos;s here, and what moved.</h1>
        <p className="body mt-5 max-w-[44rem]">A baseline at onboarding, the same five statements after every module. Group numbers only, nothing per person; a module shows its numbers once {MIN_GROUP} members have answered, and text arrives unattributed.</p>
      </section>
      <section className="sheet">
        <div className="wrap py-14 grid gap-12">
          <div>
            <p className="sheet-label">Sheet A · Audience · {a.n} baseline{a.n === 1 ? "" : "s"}</p>
            {a.n === 0 ? <p className="mt-4 mb-0">No baselines yet. Members see “Start here” on their library until they save one.</p> : (
              <div className="grid gap-8 mt-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(220px,100%),1fr))" }}>
                <div><p className="title text-[22px] m-0">Ages</p><ul className="mt-2 pl-5">{a.ages.map(([k, n]) => <li key={k}>{k}: {n}</li>)}</ul></div>
                <div><p className="title text-[22px] m-0">Home states</p><ul className="mt-2 pl-5">{a.states.map(([k, n]) => <li key={k}>{k}: {n}</li>)}</ul></div>
                <div><p className="title text-[22px] m-0">Shared</p><ul className="mt-2 pl-5"><li>Strengths or personality results: {a.personalityShared}</li><li>Supervisor or mentor: {a.supervisorGiven}</li></ul></div>
                <div><p className="title text-[22px] m-0">Baseline (1–7)</p>{a.baseline ? <ul className="mt-2 pl-5">{SHIFT_ITEMS.map((it, k) => <li key={it.id}>{it.text} {f(a.baseline![k])}</li>)}</ul> : <p className="mt-2">Shown at {MIN_GROUP}+ baselines.</p>}</div>
              </div>
            )}
          </div>
          <div>
            <p className="sheet-label">Sheet B · Shift from baseline, by module</p>
            {impact.length === 0 ? <p className="mt-4 mb-0">No after-checks yet.</p> : (
              <div className="overflow-x-auto mt-6">
                <table className="w-full text-[15px]" style={{ borderCollapse: "collapse" }}>
                  <thead><tr className="text-left">{["Module", "n", "Worth it", ...SHIFT_ITEMS.map((it) => it.id)].map((h) => <th key={h} className="py-2 pr-4 border-b border-[var(--color-ink)] sheet-label">{h}</th>)}</tr></thead>
                  <tbody>{impact.map((r) => (
                    <tr key={`${r.program_slug}-${r.module_number}`} className="border-b border-[var(--color-ink-rule)]">
                      <td className="py-2 pr-4">{r.program_slug.toUpperCase()} {String(r.module_number).padStart(2, "0")}</td><td className="pr-4">{r.n}</td>
                      {r.n < MIN_GROUP ? <td colSpan={SHIFT_ITEMS.length + 1}>Shown at {MIN_GROUP}+ responses</td> : <><td className="pr-4">{f(r.worth)}</td>{SHIFT_ITEMS.map((_, i) => <td key={i} className="pr-4">{r.shift ? f(r.shift[i], true) : "—"}</td>)}</>}
                    </tr>
                  ))}</tbody>
                </table>
                <p className="mt-3 text-[13px]" style={{ color: "var(--color-ink-muted)" }}>{SHIFT_ITEMS.map((it) => `${it.id}: “${it.text}”`).join(" · ")}</p>
              </div>
            )}
          </div>
          {impact.some((r) => Object.keys(r.answers).length) && (
            <div><p className="sheet-label">Sheet D · Growth answers and open questions</p>
              {impact.filter((r) => Object.keys(r.answers).length).map((r) => {
                const asked = surveyFor(r.program_slug, r.module_number).questions;
                return (
                  <div key={`${r.program_slug}-${r.module_number}`} className="mt-4"><p className="title text-[20px] m-0">{r.program_slug.toUpperCase()} {String(r.module_number).padStart(2, "0")}</p>
                    {asked.filter((q) => r.answers[q.id]?.length).map((q) => <div key={q.id} className="mt-3"><p className="m-0 font-medium">{q.label}</p><ul className="mt-1 pl-5">{r.answers[q.id].map((t, i) => <li key={i}>{t}</li>)}</ul></div>)}
                  </div>
                );
              })}
            </div>
          )}
          {impact.some((r) => r.fixes.length) && (
            <div><p className="sheet-label">Sheet C · What members would change</p>
              {impact.filter((r) => r.fixes.length).map((r) => <div key={`${r.program_slug}-${r.module_number}`} className="mt-4"><p className="title text-[20px] m-0">{r.program_slug.toUpperCase()} {String(r.module_number).padStart(2, "0")}</p><ul className="mt-2 pl-5">{r.fixes.map((t, i) => <li key={i}>{t}</li>)}</ul></div>)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
