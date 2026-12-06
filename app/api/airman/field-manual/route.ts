import { signedIn, HttpError } from "@/lib/airman/guard";
import { isAdmin, audit } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";

/** The Field Manual: any question asked twice becomes an entry. Nolan is author of record; drafts publish only on his click. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!isAdmin(p)) throw new HttpError(403, "Only Nolan publishes Field Manual entries.");
    const b = await req.json();
    const db = store();
    if (b.id && (b.status === "published" || b.status === "draft")) {
      await db.update("field_manual", { id: String(b.id) }, { status: b.status, updated_at: new Date().toISOString() });
      await audit(p, `field_manual.${b.status}`, String(b.id));
      return ok();
    }
    const question = str(b.question, 300), answer = str(b.answer, 4000), research = str(b.research, 1500);
    if (!question || !answer) throw new HttpError(400, "Write the question and your answer.");
    await db.insert("field_manual", { question, answer, research: research || null, status: "draft", author_id: p.id, updated_at: new Date().toISOString() });
    return ok({ redirect: "/airman/facilitator/manual" });
  } catch (e) {
    return fail(e);
  }
}
