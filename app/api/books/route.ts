import { stripe } from "@/lib/stripe";
import { ok, bad, fail } from "@/lib/api";
import { TITLES } from "@/app/(site)/shelf/copy";
import { BOOK_PRICE, SET_PRICE, SETS, WORKS, underDevelopment } from "@/app/(site)/shelf/works";

/**
 * Book preorders. No sign-in: Stripe collects the email and shipping address, and the order lives in Stripe.
 * The price is decided here, never by the browser.
 */
export async function POST(req: Request) {
  try {
    const { item } = await req.json();
    const set = item === "narrative" || item === "nocturnes" ? SETS[item as keyof typeof SETS] : null;
    const n = Number.isInteger(item) && item >= 0 && item < TITLES.length ? (item as number) : null;
    if (!set && n === null) return bad("Unknown book.");
    const name = set ? set.name : TITLES[n!];
    const page = `${new URL(req.url).origin}/shelf/${(set ? set.books[0] : n!) < 4 ? "books" : "nocturnes"}`;
    const release = set ? "Each volume ships when it is released." : underDevelopment(n!) ? "Under development, with no release date yet. It ships when released." : [WORKS[n!], "It ships when released."].filter(Boolean).join(". ");

    const s = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: (set ? SET_PRICE : BOOK_PRICE) * 100, product_data: { name: `${name} (preorder)`, description: "Hardcover by Nolan Langford" } } }],
      shipping_address_collection: { allowed_countries: ["US"] },
      custom_text: { submit: { message: `Preorder. ${release}` } },
      success_url: `${page}?ordered=1`,
      cancel_url: page,
      metadata: { kind: "book", item: String(item) },
    });
    return ok({ url: s.url });
  } catch (e) {
    return fail(e);
  }
}
