import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { checkPublic } from "@/lib/rules";
import { ok, bad, fail, str } from "@/lib/api";
import type { Program } from "@/lib/types";

/** Publish or unpublish a program album. Same gate as drafts: checkbox, named author of record, rules re-run. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!isAdmin(member)) return bad("Only Nolan can publish.", 403);
    const b = await req.json();
    const db = store();
    const program = await db.get<Program>("programs", { slug: str(b.slug, 80) });
    if (!program) return bad("No such program.", 404);
    if (b.action === "unpublish") {
      await db.update("programs", { id: program.id }, { status: "draft" });
      return ok();
    }
    if (b.confirm !== true) return bad("Check the box to confirm you approve this album.");
    const author = str(b.author_of_record, 200);
    if (!author) return bad("Name the author of record.");
    const findings = checkPublic(
      { word: program.word, thesis: program.thesis, pain_line: program.pain_line, tagline: program.tagline, cover_alt: program.cover_alt },
      { aapexAllowed: program.slug === "aapex", authorOfRecord: author },
    );
    if (findings.length) return bad(`Publish blocked: ${findings.map((f) => `${f.field}: ${f.message}${f.match ? ` ("${f.match}")` : ""}`).join(" · ")}`, 422);
    await db.update("programs", { id: program.id }, { status: "published", author_of_record: author, published_at: new Date().toISOString() });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
