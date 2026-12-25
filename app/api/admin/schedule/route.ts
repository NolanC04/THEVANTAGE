import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";
import { ymd } from "@/lib/cohort-calendar";

/** Cohort sessions: date, title, the modules covered. Admin only. */
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can change the schedule.", 403);
    const b = await req.json();
    const db = store();
    if (b.action === "delete") await db.remove("cohort_sessions", { id: str(b.id, 64) });
    else if (b.action === "covered") await db.update("cohort_sessions", { id: str(b.id, 64) }, { covered: b.covered === true });
    else {
      const on_date = str(b.on_date, 10);
      const title = str(b.title, 120);
      const modules = str(b.modules, 120).split(/[,\s]+/).filter(Boolean).map(Number);
      if (!title) return bad("Name the session.");
      if (!ymd.test(on_date) || Number.isNaN(Date.parse(on_date))) return bad("Date as YYYY-MM-DD.");
      if (modules.some((n) => !Number.isInteger(n) || n < 1 || n > 24)) return bad("Modules: numbers from 1 to 24, separated by commas.");
      await db.insert("cohort_sessions", { cohort_id: str(b.cohort_id, 64), on_date, title, modules, covered: false });
    }
    return ok();
  } catch (e) {
    return fail(e);
  }
}
