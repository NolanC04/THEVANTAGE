import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";
import { parseIntake } from "@/lib/feedback";

/** Onboarding baseline. Saving again updates the profile; the first baseline ratings stay as recorded. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const body = await req.json();
    const parsed = parseIntake(body);
    if (typeof parsed === "string") return bad(parsed);
    const prev = await store().get<{ ratings: number[]; at: string }>("intake", { member_id: member.id });
    await store().upsert("intake", { ...parsed, member_id: member.id, ratings: prev?.ratings ?? parsed.ratings, at: prev?.at ?? new Date().toISOString(), updated_at: new Date().toISOString() }, "member_id");
    const next = typeof body.next === "string" && body.next.startsWith("/") && !body.next.startsWith("//") ? body.next : "/account";
    return ok({ redirect: next });
  } catch (e) {
    return fail(e);
  }
}
