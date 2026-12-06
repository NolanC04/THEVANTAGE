import { moduleAccess, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";

/** The three-question check, answered from memory after the Bridge. Written answers only; never marked right or wrong. */
export async function POST(req: Request, { params }: { params: Promise<{ n: string }> }) {
  try {
    const { m, e } = await moduleAccess((await params).n);
    if (!e.bridge_at) throw new HttpError(403, "Submit the Bridge first.");
    if (e.sealed_at) throw new HttpError(409, "This module is sealed.");
    if (e.check_answers) throw new HttpError(409, "Already saved.");
    const qs = m.content.check ?? [];
    if (!qs.length) throw new HttpError(404, "This module has no check yet.");
    const raw = (await req.json()).answers;
    const answers = Array.isArray(raw) ? raw.slice(0, qs.length).map((a: unknown) => str(a, 1500)) : [];
    if (answers.length !== qs.length || answers.some((a) => !a)) throw new HttpError(400, "Answer all three from memory first. A line each is enough.");
    const check_answers = { answers, at: new Date().toISOString() };
    await store().update("module_entries", { id: e.id }, { check_answers });
    return ok({ check_answers });
  } catch (e) {
    return fail(e);
  }
}
