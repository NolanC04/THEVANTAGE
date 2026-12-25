import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";

/** Member accounts and service submissions. Admin only. */
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can change accounts.", 403);
    const b = await req.json();
    const db = store();
    const id = str(b.member_id, 64);
    if (b.action === "seat") await db.update("members", { id }, { tier: b.seat === true ? "cohort" : "free" });
    else if (b.action === "approve" || b.action === "decline") {
      const sub = await db.get<{ service: string }>("service_submissions", { member_id: id });
      if (!sub) return bad("No submission for that member.", 404);
      const yes = b.action === "approve";
      await db.update("service_submissions", { member_id: id }, { status: yes ? "approved" : "declined" });
      await db.update("members", { id }, yes ? { verified_military: true, verification_type: sub.service, verified_at: new Date().toISOString() } : { verified_military: false, verification_type: null, verified_at: null });
    } else return bad("Unknown action.");
    return ok();
  } catch (e) {
    return fail(e);
  }
}
