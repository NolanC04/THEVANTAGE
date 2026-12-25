import Link from "next/link";

const L = [["/admin", "Programs and drafts"], ["/admin/cohorts", "Cohorts and schedule"], ["/admin/members", "Members"], ["/admin/newsletter", "Newsletter"], ["/admin/forge", "FORGE"], ["/admin/insights", "Insights"], ["/airman/facilitator", "Run a military class"], ["/airman/admin", "Military console"]];

export function AdminNav() {
  return (
    <nav aria-label="Back office" className="flex flex-wrap gap-x-5 gap-y-2 label text-[15px] mb-10">
      {L.map(([h, l]) => <Link key={h} href={h} className="py-2">{l}</Link>)}
    </nav>
  );
}
