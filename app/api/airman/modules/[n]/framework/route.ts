import { moduleAccess, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail } from "@/lib/airman/api";

/** Saves the learner's work on the module's interactive framework into their own entry (Almanac, owner only). */
export async function POST(req: Request, { params }: { params: Promise<{ n: string }> }) {
  try {
    const { m, e } = await moduleAccess((await params).n);
    if (!m.content.framework) throw new HttpError(404, "This module has no framework yet.");
    if (e.sealed_at) throw new HttpError(409, "This module is sealed.");
    const data = (await req.json()).data;
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "Nothing to save yet.");
    if (JSON.stringify(data).length > 20_000) throw new HttpError(413, "That's more than one framework can hold. Trim a few answers and save again.");
    await store().update("module_entries", { id: e.id }, { framework_data: { ...data, saved_at: new Date().toISOString() } });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
