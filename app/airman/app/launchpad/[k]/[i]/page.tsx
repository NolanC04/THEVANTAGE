import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/airman/auth";
import { launchpadPages } from "@/lib/airman/launchpad";
import { LaunchpadPage } from "@/components/airman/LaunchpadPage";

export default async function Section({ params }: { params: Promise<{ k: string; i: string }> }) {
  const p = await requireRole(["learner", "assistant", "facilitator", "admin", "comparison"]);
  if (p.role === "comparison") redirect("/airman/app");
  const { k: ks, i: is } = await params;
  const k = Number(ks), i = Number(is);
  if (!Number.isInteger(k) || k < 1 || k > 8) notFound();
  const pages = launchpadPages(k);
  const page = pages[i];
  if (!Number.isInteger(i) || !page) notFound();
  // The standalone M01 sections converge on the module. Live room rendering stays unchanged.
  if (page.module === 1) redirect("/airman/app/m/1");
  return (
    <main className="page" style={{ display: "grid", gap: 16 }}>
      <LaunchpadPage page={page} />
      <nav aria-label="Sections" style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        {i > 0 ? <Link className="btn-ghost" href={`/airman/app/launchpad/${k}/${i - 1}`}>← {pages[i - 1].label}</Link> : <Link className="btn-ghost" href="/airman/app/launchpad">All lineups</Link>}
        {i < pages.length - 1 && <Link className="btn" href={`/airman/app/launchpad/${k}/${i + 1}`}>{pages[i + 1].label} →</Link>}
      </nav>
      <p className="help" style={{ margin: 0 }}>Section {i + 1} of {pages.length}</p>
    </main>
  );
}
