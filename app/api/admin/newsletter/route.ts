import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { checkPublic } from "@/lib/rules";
import { ok, bad, fail, str } from "@/lib/api";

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
    const slug = `newsletter-${new Date().toISOString().slice(0, 10)}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
    await store().upsert("library_items", { kind: "newsletter", slug, title, body_md, tier_required: "public", status: "published", author_of_record: "Nolan Langford", published_at: new Date().toISOString() }, "slug");
    return ok();
  } catch (e) {
    return fail(e);
  }
}
