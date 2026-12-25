import "server-only";
import { redirect } from "next/navigation";
import { currentMember, isAdmin } from "./auth";

/** Back-office pages: the author of record only. */
export async function requireAdmin(path: string) {
  const m = await currentMember();
  if (!m) redirect(`/begin?next=${encodeURIComponent(path)}`);
  if (!isAdmin(m)) redirect("/");
  return m;
}
