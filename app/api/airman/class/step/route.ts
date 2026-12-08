import { signedIn, HttpError } from "@/lib/airman/guard";
import { canFacilitate, audit } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import type { ClassSession } from "@/lib/airman/access";
import { runOfShow, lineupOfSession } from "@/lib/airman/runofshow";
import { ok, fail } from "@/lib/airman/api";

/** Facilitator pushes the room to a step of the run of show. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!canFacilitate(p)) throw new HttpError(403, "Facilitators only.");
    const { id, step } = await req.json();
    const s = await store().get<ClassSession>("class_sessions", { id: String(id), closed_at: null });
    if (!s) throw new HttpError(404, "That class is not open.");
    const k = lineupOfSession(s.module_numbers);
    if (!k) throw new HttpError(400, "Live steps run for a full lineup (three modules).");
    const last = runOfShow(k).length - 1;
    const n = Math.max(0, Math.min(last, Number(step) || 0));
    await store().update("class_sessions", { id: s.id }, { step: n, step_at: new Date().toISOString() });
    await audit(p, "class.step", s.id, { step: n });
    return ok({ step: n });
  } catch (e) {
    return fail(e);
  }
}
