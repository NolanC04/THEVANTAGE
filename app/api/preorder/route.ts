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

/** Preorder a program. Priced (Stripe price on the album): checkout, recorded by the webhook. Unpriced: a free reservation. */
export async function POST(req: Request) {
  try {
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const { slug } = await req.json();
    const p = await programBySlug(str(slug, 80));
    if (!p || p.status === "published" || !p.preorder_open) return bad("This program isn't open for preorder.", 404);
    const db = store();
    const existing = await db.get<{ status: string }>("preorders", { program_id: p.id, member_id: member.id });
    if (existing && existing.status !== "cancelled" && (existing.status === "paid" || !p.preorder_price_id)) return ok({ url: `${env.siteUrl}/programs/${p.slug}/preorder?done=1` });
    if (!p.preorder_price_id) {
      await db.insert("preorders", { program_id: p.id, member_id: member.id, status: "reserved" });
      return ok({ url: `${env.siteUrl}/programs/${p.slug}/preorder?done=1` });
    }
    const discounts = member.spouse_discount && env.couponSpouse ? [{ coupon: env.couponSpouse }] : undefined;
    const s = await stripe().checkout.sessions.create({
      mode: "payment",
      customer: await customerFor(member),
      line_items: [{ price: p.preorder_price_id, quantity: 1 }],
      discounts,
      success_url: `${env.siteUrl}/programs/${p.slug}/preorder?done=1`,
      cancel_url: `${env.siteUrl}/programs/${p.slug}/preorder`,
      metadata: { member_id: member.id, kind: "preorder", program_id: p.id },
    });
    return ok({ url: s.url });
  } catch (e) {
    return fail(e);
  }
}
