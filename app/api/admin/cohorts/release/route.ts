import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";
import type { Cohort } from "@/lib/types";

// Releases one module to a cohort (the walk-through). Admin only.
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can release modules.", 403);
    const b = await req.json();
    const cohort = await store().get<Cohort>("cohorts", { id: str(b.cohort_id, 80) });
    const n = Number(b.module_number);
    if (!cohort) return bad("Cohort not found.", 404);
    if (cohort.graduated_at) return bad("This cohort has graduated.", 409);
    if (!Number.isInteger(n) || n < 1) return bad("Pick a module.");
    await store().upsert("cohort_releases", { cohort_id: cohort.id, module_number: n, released_at: new Date().toISOString() }, "cohort_id,module_number");
    return ok();
  } catch (e) {
    return fail(e);
  }
}
