import { signedIn, HttpError } from "@/lib/airman/guard";
import { canFacilitate, audit } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";
import { COHORT_CODE } from "@/lib/airman/cohorts";

/**
 * Create a cohort (an airman class) and its join code, or retire a code.
 * The code is an invite tied to the class: first-time members enroll through it,
 * returning members are added to the class with their existing profile.
 */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!canFacilitate(p)) throw new HttpError(403, "Facilitators only.");
    const b = await req.json();
    const db = store();
    if (b.retire) {
      await db.update("invites", { id: String(b.retire) }, { active: false });
      await audit(p, "cohort.code_retired", String(b.retire));
      return ok();
    }
    const name = str(b.name, 80).trim();
    const code = str(b.code, 12).trim().toUpperCase();
    if (!name) throw new HttpError(400, "Name the cohort.");
    if (!COHORT_CODE.test(code)) throw new HttpError(400, "Cohort codes use 4 to 12 letters, numbers or dashes, e.g. FROST-A.");
    if (await db.get("invites", { code })) throw new HttpError(409, "That code is taken. Pick another.");
    const c = await db.insert<{ id: string }>("classes", { name });
    await db.insert("invites", { code, role: "learner", unit: null, flight: null, class_id: c.id, created_by: p.id, active: true });
    await audit(p, "cohort.created", c.id, { code });
    return ok({ id: c.id, code });
  } catch (e) {
    return fail(e);
  }
}
