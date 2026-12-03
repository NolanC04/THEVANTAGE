import { currentMember, isAdmin } from "@/lib/auth";
import { programBySlug, moduleOf } from "@/lib/content";
import { moduleGate } from "@/lib/access";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";
import { cleanAnswer } from "@/lib/almanac/instruments";
import { cohortGate, enrollment, refresh } from "@/lib/almanac/service";

// Keeps one Almanac answer for the signed-in member and rewrites their reading in the background.
// Nothing is scored back to the member here; the reading opens when the program is complete.
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in to keep answers in your Almanac.", 401);
    const admin = isAdmin(member);
    const c = cleanAnswer(await req.json(), admin);
    if (!c.ok) return bad(c.error, c.status);
    const program = await programBySlug(c.value.program);
    const mod = program ? await moduleOf(program.id, c.value.module) : null;
    if (!program || !mod) return bad("Module not found.", 404);
    if (!moduleGate(member, program, mod).open) return bad("This module is locked for your membership.", 403);
    if (!(await cohortGate(member, program, mod.number, admin)).open) return bad("This module opens when your cohort reaches it.", 403);
    if ((await enrollment(member, program)).completed_at) return bad(`Your ${program.word} Almanac is sealed. New answers go into your next program.`, 409);
    await store().upsert(
      "almanac_responses",
      { member_id: member.id, program_slug: program.slug, module_number: mod.number, item_id: c.value.item_id, value: c.value.value, answered_at: new Date().toISOString() },
      "member_id,item_id",
    );
    await refresh(member, program);
    return ok({ kept: true });
  } catch (e) {
    return fail(e);
  }
}
