import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { priceBook } from "@/lib/price-book";
import { PRICE_FIELDS } from "@/lib/prices";
import { programBySlug } from "@/lib/content";
import { ok, bad, fail, str } from "@/lib/api";

/** Save one price, or clear it (dollars: null) to return to the starting amount. */
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can change prices.", 403);
    const b = await req.json();
    const key = str(b.key, 100);
    const slug = key.startsWith("program:") ? key.slice(8) : null;
    const known = key === "founding_open" || PRICE_FIELDS.some((f) => f.key === key) || (slug ? Boolean(await programBySlug(slug)) : false);
    if (!known) return bad("No such price.", 404);
    if (!(await priceBook()).ready) return bad("Saving isn't switched on yet: the price table hasn't been created.", 503);
    if (b.dollars === null) {
      await store().remove("site_prices", { key });
      return ok();
    }
    const dollars = Number(b.dollars);
    const min = key === "founding_open" ? 0 : 1;
    const max = key === "founding_open" ? 1 : 100000;
    if (!Number.isInteger(dollars) || dollars < min || dollars > max) return bad("Enter a whole number of dollars, 1 or more.");
    await store().upsert("site_prices", { key, dollars, updated_at: new Date().toISOString() }, "key");
    return ok();
  } catch (e) {
    return fail(e);
  }
}
