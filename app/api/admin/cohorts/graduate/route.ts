import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";
import { graduateCohort } from "@/lib/almanac/service";
import type { Cohort } from "@/lib/types";

// Graduates a cohort: every enrolled member's Almanac reading opens together.
// The admin triggers the computation but never sees a reading.
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can graduate a cohort.", 403);
    const b = await req.json();
    if (b.confirm !== true) return bad("Confirm graduation first.");
    const cohort = await store().get<Cohort>("cohorts", { id: str(b.cohort_id, 80) });
    if (!cohort) return bad("Cohort not found.", 404);
    if (cohort.graduated_at) return bad("This cohort has already graduated.", 409);
    const members = await graduateCohort(cohort.id);
    return ok({ members });
  } catch (e) {
    return fail(e);
  }
}
