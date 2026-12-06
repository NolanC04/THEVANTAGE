import { signedIn, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail } from "@/lib/airman/api";
import { parseIntake } from "@/lib/feedback";

/** The onboarding baseline: profile + the five statements. One row per learner; saving again updates the profile but keeps the first baseline. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    const parsed = parseIntake(await req.json());
    if (typeof parsed === "string") throw new HttpError(400, parsed);
    const prev = await store().get<{ ratings: number[]; at: string }>("intake", { user_id: p.id });
    await store().upsert("intake", { ...parsed, user_id: p.id, ratings: prev?.ratings ?? parsed.ratings, at: prev?.at ?? new Date().toISOString(), updated_at: new Date().toISOString() }, "user_id");
    return ok({ redirect: "/airman/app" });
  } catch (e) {
    return fail(e);
  }
}
