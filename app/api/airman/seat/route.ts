import { signedIn, HttpError } from "@/lib/airman/guard";
import { canFacilitate, audit } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ok, fail } from "@/lib/airman/api";

/** Facilitator sets a cohort member's seat (core | open) and huddle-lead (mentor) flag; also decides applications. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!canFacilitate(p)) throw new HttpError(403, "Facilitators only.");
    const b = await req.json();
    const db = store();
    if (b.application_id) {
      const status = b.status === "accepted" ? "accepted" : b.status === "declined" ? "declined" : null;
      if (!status) throw new HttpError(400, "Pick accepted or declined.");
      await db.update("applications", { id: String(b.application_id) }, { status, decided_by: p.id, decided_at: new Date().toISOString() });
      await audit(p, `application.${status}`, String(b.application_id));
      return ok();
    }
    const match = { class_id: String(b.class_id ?? ""), user_id: String(b.user_id ?? "") };
    if (!(await db.get("class_members", match))) throw new HttpError(404, "Member not found in that cohort.");
    const patch: Record<string, unknown> = {};
    if (b.seat === "core" || b.seat === "open") patch.seat = b.seat;
    if (typeof b.mentor === "boolean") patch.mentor = b.mentor;
    if (!Object.keys(patch).length) throw new HttpError(400, "Nothing to change.");
    await db.update("class_members", match, patch);
    await audit(p, "seat.changed", match.user_id, patch);
    return ok();
  } catch (e) {
    return fail(e);
  }
}
