import { currentMember } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { store } from "@/lib/store";
import { programBySlug } from "@/lib/content";
import { env } from "@/lib/env";
import { ok, bad, fail, str } from "@/lib/api";
import type { Member } from "@/lib/types";

async function customerFor(m: Member) {
  if (m.stripe_customer_id) return m.stripe_customer_id;
  const c = await stripe().customers.create({ email: m.email, metadata: { member_id: m.id } });
  await store().update("members", { id: m.id }, { stripe_customer_id: c.id });
  return c.id;
}

/**
 * Preorder a program. mode "reserve" (or no price set): a free reservation that holds a place.
 * mode "pay" with a Stripe price on the album: checkout, recorded by the webhook; a reserved member can pay later the same way.
 */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const body = await req.json();
    const p = await programBySlug(str(body.slug, 80));
    if (!p || p.status === "published" || !p.preorder_open) return bad("This program isn't open for preorder.", 404);
    // "reserve": hold a place now, no charge (always allowed). "pay": Stripe checkout, only once the album has a price.
    const price = body.mode === "reserve" ? null : p.preorder_price_id;
    const db = store();
    const done = { url: `${env.siteUrl}/programs/${p.slug}/preorder?done=1` };
    const existing = await db.get<{ status: string }>("preorders", { program_id: p.id, member_id: member.id });
    if (existing?.status === "paid") return ok(done);
    if (!price) {
      if (existing && existing.status !== "cancelled") return ok(done);
      await db.upsert("preorders", { program_id: p.id, member_id: member.id, status: "reserved" }, "program_id,member_id");
      return ok(done);
    }
    const discounts = member.spouse_discount && env.couponSpouse ? [{ coupon: env.couponSpouse }] : undefined;
    const s = await stripe().checkout.sessions.create({
      mode: "payment",
      customer: await customerFor(member),
      line_items: [{ price, quantity: 1 }],
      discounts,
      success_url: done.url,
      cancel_url: `${env.siteUrl}/programs/${p.slug}/preorder`,
      metadata: { member_id: member.id, kind: "preorder", program_id: p.id },
    });
    return ok({ url: s.url });
  } catch (e) {
    return fail(e);
  }
}
