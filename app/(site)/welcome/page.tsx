import { redirect } from "next/navigation";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

/** After sign-in: a new member does onboarding once; everyone else goes straight on. */
export default async function Welcome({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const { to } = await searchParams;
  const next = to?.startsWith("/") && !to.startsWith("//") ? to : "/launchpad";
  const m = await currentMember();
  if (!m) redirect(`/begin?next=${encodeURIComponent(next)}`);
  const done = await store().get("intake", { member_id: m.id });
  redirect(done ? next : `/onboarding?next=${encodeURIComponent(next)}`);
}
