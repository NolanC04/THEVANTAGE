import { after } from "next/server";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { checkPublic } from "@/lib/rules";
import { ok, bad, fail, str } from "@/lib/api";
import { buildOutline, publishLetter, type LetterDraft } from "@/lib/letter/pipeline";

export const maxDuration = 300;

/** Publish a newsletter issue to the site. Public rules run first; Nolan is the author of record. */
export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!isAdmin(m)) return bad("Only Nolan can publish.", 403);
    const b = await req.json();
    const title = str(b.title, 160);
    const body_md = str(b.body_md, 20000);
    if (!title || !body_md) return bad("A title and the letter are both needed.");
    const findings = checkPublic({ title, body_md }, { aapexAllowed: false, authorOfRecord: "Nolan Langford" });
    if (findings.length) return bad(findings.map((f) => `${f.message} (${f.match})`).join(" "), 422);
    const d = await store().insert<LetterDraft>("letter_drafts", { seed_title: "Written by hand", title, body_md, status: "draft", video_status: "none" });
    await publishLetter(d.id);
    after(() => buildOutline(d.id));
    return ok();
  } catch (e) {
    return fail(e);
  }
}
