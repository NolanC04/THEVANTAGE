import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";
import { parseFeedback } from "@/lib/feedback";

/** After-check for one finished piece of material (a sealed module). Once per module. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const b = await req.json();
    const program_slug = typeof b.program === "string" ? b.program.slice(0, 80) : "";
    const module_number = Number(b.module);
    if (!program_slug || !Number.isInteger(module_number)) return bad("Which module is this for?");
    const sealed = await store().get("almanac_entries", { member_id: member.id, program_slug, module_number });
    if (!sealed) return bad("Finish the module first.", 403);
    if (await store().get("feedback", { member_id: member.id, program_slug, module_number })) return bad("Already sent for this module.", 409);
    const parsed = parseFeedback(b);
    if (typeof parsed === "string") return bad(parsed);
    await store().insert("feedback", { ...parsed, member_id: member.id, program_slug, module_number, at: new Date().toISOString() });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
