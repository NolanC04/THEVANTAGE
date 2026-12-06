import { FinishSignIn } from "@/components/auth/FinishSignIn";

export const metadata = { title: "Signing in", robots: { index: false } };

export default async function Confirm({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const cohort = (await searchParams).cohort?.replace(/[^A-Za-z0-9-]/g, "").slice(0, 12);
  const then = cohort ? `/airman/auth/finish?cohort=${encodeURIComponent(cohort)}` : "/airman/auth/finish";
  return (
    <main className="page" style={{ paddingTop: 48 }}>
      <FinishSignIn then={then} retryHref={cohort ? `/airman?code=${encodeURIComponent(cohort)}` : "/airman"} className="card" />
    </main>
  );
}
