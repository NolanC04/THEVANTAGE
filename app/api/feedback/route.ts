import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";
import { parseFeedback } from "@/lib/feedback";
import { programBySlug, moduleOf } from "@/lib/content";
import { moduleGate } from "@/lib/access";
import { accessFor } from "@/lib/entitlements";
import { parseAnswers, surveyFor } from "@/lib/module-survey";

/** The survey after a module the member can open. Once per module. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const b = await req.json();
    const program_slug = typeof b.program === "string" ? b.program.slice(0, 80) : "";
    const module_number = Number(b.module);
    if (!program_slug || !Number.isInteger(module_number)) return bad("Which module is this for?");
    const program = await programBySlug(program_slug);
    const mod = program ? await moduleOf(program.id, module_number) : null;
    if (!program || !mod) return bad("Module not found.", 404);
    if (!moduleGate(member, program, mod, await accessFor(member, program)).open) return bad("This module is locked for your membership.", 403);
    if (await store().get("feedback", { member_id: member.id, program_slug, module_number })) return bad("Already sent for this module.", 409);
    const parsed = parseFeedback(b);
    if (typeof parsed === "string") return bad(parsed);
    const answers = parseAnswers(b, surveyFor(program_slug, module_number));
    await store().insert("feedback", { ...parsed, answers, member_id: member.id, program_slug, module_number, at: new Date().toISOString() });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
