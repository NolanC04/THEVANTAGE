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
    if (b.action === "preorder_open_all") {
      // Every draft album whose own fields pass the public rules opens for preorder; the rest are listed back.
      const drafts = (await db.list<Program>("programs", { status: "draft" })).filter((p) => !p.preorder_open);
      const blocked: string[] = [];
      for (const p of drafts) {
        const f = checkPublic({ word: p.word, thesis: p.thesis, pain_line: p.pain_line, tagline: p.tagline, cover_alt: p.cover_alt }, { aapexAllowed: false, authorOfRecord: "Nolan Langford" });
        if (f.length) blocked.push(`${p.word} (${f.map((x) => x.match ?? x.field).join(", ")})`);
        else await db.update("programs", { id: p.id }, { preorder_open: true });
      }
      return ok({ opened: drafts.length - blocked.length, blocked });
    }
    const program = await db.get<Program>("programs", { slug: str(b.slug, 80) });
    if (!program) return bad("No such program.", 404);
    if (b.action === "preorder_close") {
      await db.update("programs", { id: program.id }, { preorder_open: false });
      return ok();
    }
    if (b.action === "preorder_price") {
      const price = str(b.price_id, 120).trim();
      if (price && !/^price_[A-Za-z0-9]+$/.test(price)) return bad("A Stripe price id starts with price_.");
      await db.update("programs", { id: program.id }, { preorder_price_id: price || null });
      return ok();
    }
    if (b.action === "preorder_open") {
      // Opening for preorder shows the album card publicly, so the album's own fields pass the same rules as a publish.
      const findings = checkPublic(
        { word: program.word, thesis: program.thesis, pain_line: program.pain_line, tagline: program.tagline, cover_alt: program.cover_alt },
        { aapexAllowed: program.slug === "aapex", authorOfRecord: "Nolan Langford" },
      );
      if (findings.length) return bad(`Preorder blocked: ${findings.map((f) => `${f.field}: ${f.message}${f.match ? ` ("${f.match}")` : ""}`).join(" · ")}`, 422);
      await db.update("programs", { id: program.id }, { preorder_open: true });
      return ok();
    }
    if (b.action === "unpublish") {
      await db.update("programs", { id: program.id }, { status: "draft" });
      return ok();
    }
    if (b.confirm !== true) return bad("Check the box to confirm you approve this narrative journey.");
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
