import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { optIn } from "@/lib/mailing";
import { PRIVACY_VERSION } from "@/lib/privacy";
import { ok, fail } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (m && !(await store().get("privacy_consents", { member_id: m.id, version: PRIVACY_VERSION })))
      await store().upsert("privacy_consents", { member_id: m.id, version: PRIVACY_VERSION, accepted_at: new Date().toISOString() }, "member_id");
    const b = await req.json().catch(() => ({}));
    if (m && b.news === true) {
      await optIn(m.email);
      return ok({ subscribed: true });
    }
    return ok();
  } catch (e) {
    return fail(e);
  }
}
