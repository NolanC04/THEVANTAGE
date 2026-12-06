import { signedIn, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";
import { lineupContent, openFieldSets, cohortFor, type FieldSet } from "@/lib/airman/fieldsets";
import { standbyUsed } from "@/lib/airman/cycle";

/**
 * Field set: private reflection (owner only) + a short action post shared with the member's own group.
 * `standby: true` uses the member's one standby pass for the year: the field set arrives at the following lineup.
 */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    const b = await req.json();
    const k = Number(b.lineup);
    if (!(await openFieldSets(p)).includes(k)) throw new HttpError(403, "This field set opens when your lineup's class closes.");
    const db = store();
    const mine = await db.list<FieldSet>("field_sets", { user_id: p.id });
    if (mine.some((f) => f.lineup === k && !f.standby)) throw new HttpError(409, "Already submitted.");
    const now = new Date();
    if (b.standby === true) {
      if (standbyUsed(mine, now.getUTCFullYear())) throw new HttpError(409, "Your standby pass for this year is used. Talk to Nolan.");
      await db.insert("field_sets", { user_id: p.id, class_id: await cohortFor(p, k), lineup: k, reflection: [], action_post: "", nolan_only: false, standby: true, submitted_at: now.toISOString() });
      return ok({ standby: true });
    }
    const content = await lineupContent(k);
    const prompts = content?.field_set.reflection ?? [];
    const raw: unknown[] = Array.isArray(b.reflection) ? b.reflection : Array.from({ length: Math.max(prompts.length, 1) }, (_, i) => b[`r${i}`]);
    const reflection = raw.slice(0, Math.max(prompts.length, 1)).map((x) => str(x, 3000));
    if (!reflection.length || reflection.some((x: string) => !x)) throw new HttpError(400, "Answer each reflection question. A few lines each is enough.");
    const action_post = str(b.action_post, 600);
    if (!action_post) throw new HttpError(400, "Write the action post: one to three sentences on what you did and what happened.");
    // A standby record for this lineup is replaced by the real submission.
    await db.remove("field_sets", { user_id: p.id, lineup: k, standby: true });
    await db.insert("field_sets", { user_id: p.id, class_id: await cohortFor(p, k), lineup: k, reflection, action_post, nolan_only: b.nolan_only === true || b.nolan_only === "on", standby: false, submitted_at: now.toISOString() });
    return ok({ redirect: `/airman/app/field-set?l=${k}` });
  } catch (e) {
    return fail(e);
  }
}
