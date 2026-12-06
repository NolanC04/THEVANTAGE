import { HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str, isEmail } from "@/lib/airman/api";

/** Core-seat application (Operating Model v1.0). Public form; no account needed. Supervisor consent is required. */
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const name = str(b.name, 120), email = str(b.email, 200).toLowerCase();
    if (!name || !isEmail(email)) throw new HttpError(400, "Enter your name and a working email.");
    const answers = [str(b.q1, 1500), str(b.q2, 1500), str(b.q3, 1500)];
    if (answers.some((a) => !a)) throw new HttpError(400, "Answer all three questions. A few lines each is enough.");
    const supervisor_name = str(b.supervisor_name, 120), supervisor_email = str(b.supervisor_email, 200).toLowerCase();
    if (!supervisor_name || !isEmail(supervisor_email)) throw new HttpError(400, "Enter your supervisor's name and email.");
    if (b.supervisor_consent !== true && b.supervisor_consent !== "on") throw new HttpError(400, "Core seats need your consent for the supervisor rating. Without it you can still take open seats.");
    const db = store();
    if (await db.get("applications", { email, status: "new" })) throw new HttpError(409, "You already have an application in. Nolan answers within a week.");
    await db.insert("applications", {
      name, email, unit: str(b.unit, 80) || null, shift: str(b.shift, 80) || null, group_pref: b.group_pref === "B" ? "B" : b.group_pref === "A" ? "A" : null,
      goal: str(b.goal, 600) || null, answers, supervisor_name, supervisor_email, supervisor_consent_at: new Date().toISOString(), status: "new", at: new Date().toISOString(),
    });
    return ok({ message: "Application received. Nolan answers within a week." });
  } catch (e) {
    return fail(e);
  }
}
