import { signedIn, HttpError } from "@/lib/airman/guard";
import { canFacilitate } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";

/** Group A → Group B versions: friction logged after each Group A night, fixed before Group B. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!canFacilitate(p)) throw new HttpError(403, "Facilitators only.");
    const b = await req.json();
    const lineup = Number(b.lineup);
    if (!Number.isInteger(lineup) || lineup < 1 || lineup > 8) throw new HttpError(400, "Pick a lineup 1 to 8.");
    const version = str(b.version, 20), what = str(b.what, 1500), why = str(b.why, 1500);
    if (!version || !what) throw new HttpError(400, "Give the version and what changed.");
    await store().insert("version_notes", { lineup, group_name: b.group_name === "B" ? "B" : "A", version, what, why: why || null, author_id: p.id, at: new Date().toISOString() });
    return ok({ redirect: "/airman/facilitator/versions" });
  } catch (e) {
    return fail(e);
  }
}
