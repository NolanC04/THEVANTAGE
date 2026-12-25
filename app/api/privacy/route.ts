import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { PRIVACY_VERSION } from "@/lib/privacy";
import { ok, fail } from "@/lib/api";

export async function POST() {
  try {
    const m = await currentMember();
    if (m && !(await store().get("privacy_consents", { member_id: m.id, version: PRIVACY_VERSION })))
      await store().upsert("privacy_consents", { member_id: m.id, version: PRIVACY_VERSION, accepted_at: new Date().toISOString() }, "member_id");
    return ok();
  } catch (e) {
    return fail(e);
  }
}
