import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";

const lines = (v: unknown) =>
  (typeof v === "string" ? v.split("\n") : []).map((s) => s.trim()).filter(Boolean).slice(0, 24).map((s) => s.slice(0, 120));
const one = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 160) : "") || null;

/** The member's Dome: the given (dome), the chosen (garden), four cornerstones, a keystone and a capstone. Private to the member. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const body = await req.json();
    const cornerstones = (Array.isArray(body.cornerstones) ? body.cornerstones : []).slice(0, 4).map((s: unknown) => (typeof s === "string" ? s.trim().slice(0, 120) : ""));
    const base = { member_id: member.id, given: lines(body.given), chosen: lines(body.chosen), updated_at: new Date().toISOString() };
    try {
      await store().upsert("dome", { ...base, cornerstones, keystone: one(body.keystone), capstone: one(body.capstone) }, "member_id");
    } catch (e) {
      // Until the citadel columns are migrated, keep the Dome and garden saving and say plainly what didn't.
      if (!/cornerstones|keystone|capstone|column/i.test(String((e as Error).message))) throw e;
      await store().upsert("dome", base, "member_id");
      return bad("Your Dome and garden saved. Cornerstones, keystone and capstone can't be saved until the database update is applied.", 503);
    }
    return ok();
  } catch (e) {
    return fail(e);
  }
}
