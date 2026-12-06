import { moduleAccess, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail } from "@/lib/airman/api";
import { parseFeedback } from "@/lib/feedback";

/** The after-check for one module: same five statements as the baseline, plus worth, one change and one fix. Once per module. */
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const { p, e, n } = await moduleAccess(String(b.module));
    if (!e.check_answers && !e.sealed_at) throw new HttpError(403, "Finish the module first.");
    if (await store().get("feedback", { user_id: p.id, module_number: n })) throw new HttpError(409, "Already sent for this module.");
    const parsed = parseFeedback(b);
    if (typeof parsed === "string") throw new HttpError(400, parsed);
    await store().insert("feedback", { ...parsed, user_id: p.id, program_slug: "aapex", module_number: n, at: new Date().toISOString() });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
