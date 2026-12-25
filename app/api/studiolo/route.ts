import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";

const KINDS = ["project", "note", "almanac", "movie", "video", "music", "other"];
type Item = { id: string; member_id: string; position: number };

/** A member's own Studiolo. Every read and write is filtered by the signed-in member. */
export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!m) return bad("Sign in first.", 401);
    const b = await req.json();
    const db = store();
    const mine = await db.list<Item>("studiolo_items", { member_id: m.id }, { column: "position" });
    if (b.action === "delete") {
      await db.remove("studiolo_items", { id: str(b.id, 64), member_id: m.id });
    } else if (b.action === "move") {
      const i = mine.findIndex((x) => x.id === b.id);
      const j = i + (b.dir === "up" ? -1 : 1);
      if (i < 0 || j < 0 || j >= mine.length) return ok();
      [mine[i], mine[j]] = [mine[j], mine[i]];
      await Promise.all(mine.map((x, position) => db.update("studiolo_items", { id: x.id, member_id: m.id }, { position })));
    } else {
      const kind = str(b.kind, 20).toLowerCase();
      const title = str(b.title, 160);
      const url = str(b.url, 500);
      if (!KINDS.includes(kind)) return bad("Pick a kind.");
      if (!title) return bad("Give it a title.");
      if (url && !/^https?:\/\//i.test(url)) return bad("Links start with http:// or https://.");
      if (mine.length >= 500) return bad("Your Studiolo is full (500 pieces).");
      const position = mine.length ? Math.max(...mine.map((x) => x.position)) + 1 : 0;
      await db.insert("studiolo_items", { member_id: m.id, kind, title, body: str(b.body, 4000) || null, url: url || null, position });
    }
    return ok();
  } catch (e) {
    return fail(e);
  }
}
