import "server-only";
import { isAdmin } from "./auth";
import { store } from "./store";
import type { Member, Program } from "./types";

/** What this member holds beyond their tier: admin rights, or this program bought on its own. */
export async function accessFor(member: Member, program: Program): Promise<{ admin: boolean; owned: boolean }> {
  const bought = await store().get<{ status: string }>("preorders", { program_id: program.id, member_id: member.id });
  return { admin: isAdmin(member), owned: bought?.status === "paid" };
}
