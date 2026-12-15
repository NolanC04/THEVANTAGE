import { HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";
import { SUPERVISOR_ITEMS, cleanRating, hashToken } from "@/lib/airman/verification";

type Link = { id: string; wave: string; expires_at: string; used_at: string | null };

/** Public: a supervisor submits one rating through their link. No account, no learner name stored with the answers. */
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const token = str(b.token, 100);
    const db = store();
    const link = token ? await db.get<Link>("supervisor_links", { token_hash: hashToken(token) }) : null;
    if (!link) throw new HttpError(404, "This link isn't valid. Ask the facilitator for a new one.");
    if (link.used_at) throw new HttpError(409, "This rating was already sent. Thank you.");
    if (Date.parse(link.expires_at) < Date.now()) throw new HttpError(410, "This link has expired. Ask the facilitator for a new one.");
    let responses: number[];
    try {
      responses = cleanRating(SUPERVISOR_ITEMS, SUPERVISOR_ITEMS.map((_, i) => b[`r${i}`]));
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    await db.insert("supervisor_ratings", { link_id: link.id, wave: link.wave, responses, at: new Date().toISOString() });
    await db.update("supervisor_links", { id: link.id }, { used_at: new Date().toISOString() });
    return ok({ message: "Sent. Thank you. Reports show group averages only." });
  } catch (e) {
    return fail(e);
  }
}
