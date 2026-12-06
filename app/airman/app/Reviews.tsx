import Link from "next/link";
import { code } from "@/lib/airman/program";
import { recallDue } from "@/lib/airman/cycle";

/** Recall reps (Operating Model v1.0): one per sealed module, on day 2 (Phase 1), 7 (Phase 2) or 21 (Phase 3) after sealing. */
export function Reviews({ entries }: { entries: { n: number; sealed_at: string; reviews: number[] }[] }) {
  const due = recallDue(entries.map((e) => ({ n: e.n, sealed_at: e.sealed_at, reviewed: e.reviews })), Date.now());
  if (!due.length) return null;
  return (
    <div className="card-activity">
      <span className="k">RECALL REP · FROM MEMORY</span>
      {due.slice(0, 3).map(({ n, d }) => (
        <Link key={`${n}-${d}`} href={`/airman/app/almanac/review?n=${n}&d=${d}`} style={{ display: "block", marginTop: 8, fontWeight: 600 }}>Day {d} recall · {code(n)}</Link>
      ))}
    </div>
  );
}
