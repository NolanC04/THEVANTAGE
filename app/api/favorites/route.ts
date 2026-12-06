import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";

const KINDS = new Set(["item", "module", "program", "framework"]);

/** Toggle a favorite. Favorites and purchases sit at the top of the member's library. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in to keep favorites.", 401);
    const b = await req.json();
    const kind = String(b.kind), ref = typeof b.ref === "string" ? b.ref.slice(0, 120) : "";
    if (!KINDS.has(kind) || !ref) return bad("Nothing to favorite.");
    const db = store();
    const existing = await db.get("favorites", { member_id: member.id, kind, ref });
    if (existing) {
      await db.remove("favorites", { member_id: member.id, kind, ref });
      return ok({ on: false });
    }
    await db.insert("favorites", { member_id: member.id, kind, ref, at: new Date().toISOString() });
    return ok({ on: true });
  } catch (e) {
    return fail(e);
  }
}
