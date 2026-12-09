import { signedIn } from "@/lib/airman/guard";
import { canFacilitate } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import type { ClassSession } from "@/lib/airman/access";
import { runOfShow, lineupOfSession } from "@/lib/airman/runofshow";
import { launchpadPage } from "@/lib/airman/launchpad";
import { ok, fail } from "@/lib/airman/api";

type Live = ClassSession & { step?: number; step_at?: string | null };

/** The open class this person is in, and the step the facilitator has pushed. Learners only ever see learner text. */
export async function GET(req: Request) {
  try {
    const p = await signedIn();
    const db = store();
    const want = new URL(req.url).searchParams.get("id");
    const open = (await db.list<Live>("class_sessions", { closed_at: null })).filter((s) => lineupOfSession(s.module_numbers));
    let s: Live | undefined;
    if (canFacilitate(p)) s = open.find((x) => x.id === want) ?? open.find((x) => x.opened_by === p.id);
    else {
      const joined = new Set((await db.list<{ class_session_id: string }>("class_joins", { user_id: p.id })).map((j) => j.class_session_id));
      s = open.filter((x) => joined.has(x.id)).sort((a, b) => b.opened_at.localeCompare(a.opened_at))[0];
    }
    if (!s) return ok({ live: null });
    const steps = runOfShow(lineupOfSession(s.module_numbers)!);
    const i = Math.min(s.step ?? 0, steps.length - 1);
    const strip = (x: (typeof steps)[number]) => ({ i: x.i, t: x.t, part: x.part, module: x.module, label: x.label, learner: x.learner });
    if (canFacilitate(p)) {
      const joins = await db.list("class_joins", { class_session_id: s.id });
      return ok({ live: { id: s.id, code: s.code, step: i, steps, joined: joins.length } });
    }
    if (p.role === "comparison") return ok({ live: null });
    const k = lineupOfSession(s.module_numbers)!;
    return ok({ live: { code: s.code, step: i, total: steps.length, current: strip(steps[i]), next: i < steps.length - 1 ? steps[i + 1].label : null, page: launchpadPage(k, i) } });
  } catch (e) {
    return fail(e);
  }
}
