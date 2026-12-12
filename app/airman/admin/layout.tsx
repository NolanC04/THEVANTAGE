import Link from "next/link";
import { requireRole } from "@/lib/airman/auth";
import { AppHeader } from "@/components/airman/AppHeader";
import { Footer } from "@/components/airman/Footer";

export const dynamic = "force-dynamic";

const NAV: [string, string][] = [
  ["/airman/admin", "Dashboard"],
  ["/airman/admin/cohorts", "Cohorts"],
  ["/airman/admin/people", "People"],
  ["/airman/admin/applications", "Applications"],
  ["/airman/admin/material", "Material"],
  ["/airman/admin/submissions", "Submissions"],
  ["/airman/admin/forge", "FORGE"],
  ["/airman/admin/gene", "Ask GENE"],
  ["/airman/admin/views", "View as"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await requireRole(["admin"]);
  return (
    <>
      <AppHeader profile={p} view="Admin" />
      <nav aria-label="Admin" style={{ borderBottom: "1px solid var(--color-border)", overflowX: "auto" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 16px", display: "flex", gap: 4 }}>
          {NAV.map(([h, l]) => <Link key={h} href={h} style={{ padding: "12px 10px", whiteSpace: "nowrap", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>{l}</Link>)}
        </div>
      </nav>
      {children}
      <Footer />
    </>
  );
}
