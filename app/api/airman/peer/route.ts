import { signedIn, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";
import { peerTargets } from "@/lib/airman/cycle";
import type { FieldSet, PeerReply } from "@/lib/airman/fieldsets";

/** Peer feedback: three fixed boxes on an assigned peer's action post. About the work, never the person. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    const b = await req.json();
    const db = store();
    const post = await db.get<FieldSet>("field_sets", { id: String(b.field_set_id ?? "") });
    if (!post || post.standby || post.nolan_only) throw new HttpError(404, "Post not found.");
    const mine = await db.get<FieldSet>("field_sets", { user_id: p.id, lineup: post.lineup, standby: false });
    if (!mine) throw new HttpError(403, "Submit your own field set first.");
    const group = (await db.list<FieldSet>("field_sets", { lineup: post.lineup, standby: false })).filter((f) => f.class_id === mine.class_id && !f.nolan_only);
    if (!peerTargets(group.map((f) => f.user_id), p.id).includes(post.user_id)) throw new HttpError(403, "This post isn't one of yours to reply to.");
    if (await db.get<PeerReply>("peer_feedback", { field_set_id: post.id, author_id: p.id })) throw new HttpError(409, "Already replied.");
    const did = str(b.did, 300), worked = str(b.worked, 600), question = str(b.question, 300);
    if (!did || !worked || !question) throw new HttpError(400, "Fill all three boxes.");
    await db.insert("peer_feedback", { field_set_id: post.id, author_id: p.id, did, worked, question, at: new Date().toISOString() });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
