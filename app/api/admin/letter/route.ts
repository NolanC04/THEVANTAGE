import { after } from "next/server";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";
import { draftLetter, publishLetter, buildOutline, type LetterDraft } from "@/lib/letter/pipeline";

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!isAdmin(m)) return bad("Only Nolan can do that.", 403);
    const b = await req.json();
    const action = str(b.action, 20);
    if (action === "draft") {
      await draftLetter({ topic: str(b.topic, 4000) || undefined });
      return ok();
    }
    const db = store();
    const id = str(b.id, 60);
    const d = id ? await db.get<LetterDraft>("letter_drafts", { id }) : null;
    if (!d) return bad("That draft no longer exists.", 404);
    if (action === "save" || action === "publish") {
      const title = str(b.title, 160), body_md = str(b.body_md, 40000);
      if (!title || !body_md) return bad("A title and the letter are both needed.");
      await db.update("letter_drafts", { id }, { title, body_md });
      if (action === "save") return ok();
      const { findings } = await publishLetter(id);
      if (findings.length) return bad(`Saved, not published. ${findings.length} to clear: ${findings.map((f) => f.match || f.message).join(" · ")}`, 422);
      after(() => buildOutline(id));
      return ok();
    }
    if (action === "outline") {
      if (d.status !== "published") return bad("Publish the letter first.");
      await db.update("letter_drafts", { id }, { video_status: "building", video_error: null });
      after(() => buildOutline(id));
      return ok();
    }
    if (action === "discard") {
      if (d.status === "published") return bad("A published letter stays on record.");
      await db.update("letter_drafts", { id }, { status: "discarded" });
      return ok();
    }
    return bad("Unknown action.");
  } catch (e) {
    return fail(e);
  }
}
