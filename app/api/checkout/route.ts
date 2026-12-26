import { currentMember } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { currentCohort, programBySlug, seatsTaken } from "@/lib/content";
import { accessFor } from "@/lib/entitlements";
import { hasPaidAccess } from "@/lib/access";
import { AAPEX_PRICE, COHORT_PRICE, COHORT_FOUNDING_PRICE } from "@/lib/prices";
import { salesOpen } from "@/lib/sales";
import { store } from "@/lib/store";
import { env, ConfigError } from "@/lib/env";
import { ok, bad, fail } from "@/lib/api";
import type { Member } from "@/lib/types";

async function customerFor(m: Member) {
  if (m.stripe_customer_id) return m.stripe_customer_id;
  const c = await stripe().customers.create({ email: m.email, metadata: { member_id: m.id } });
  await store().update("members", { id: m.id }, { stripe_customer_id: c.id });
  return c.id;
}

export async function POST(req: Request) {
  try {
    const { plan } = await req.json();
    const member = await currentMember();
    if (!member) return bad("Sign in first.", 401);
    const customer = await customerFor(member);
    const discounts = member.spouse_discount && env.couponSpouse ? [{ coupon: env.couponSpouse }] : undefined;

    if (plan === "cohort" || plan === "cohort_founding") {
      const founding = plan === "cohort_founding";
      if (!env.stripeSecret) throw new ConfigError("STRIPE_SECRET_KEY");
      if (!salesOpen(plan)) return bad("Founding seats aren't open.", 409);
      const cohort = await currentCohort();
      if (!cohort) return bad("No cohort is open right now.", 409);
      if ((await seatsTaken(cohort.id)) >= cohort.seats) return bad("Every seat in this cohort is taken. Apply for the next one.", 409);
      const s = await stripe().checkout.sessions.create({
        mode: "payment",
        customer,
        line_items: [{ price_data: { currency: "usd", unit_amount: (founding ? COHORT_FOUNDING_PRICE : COHORT_PRICE) * 100, product_data: { name: founding ? "Launchpad Cohort · founding seat" : "Launchpad Cohort · one seat" } }, quantity: 1 }],
        discounts,
        success_url: `${env.siteUrl}/account?joined=cohort`,
        cancel_url: `${env.siteUrl}/launchpad`,
        metadata: { member_id: member.id, kind: "cohort", cohort_id: cohort.id },
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
      return ok({ url: s.url });
    }
    if (plan === "aapex") {
      const program = await programBySlug("aapex");
      if (!program || program.status !== "published") return bad("AAPEX is not open for purchase.", 409);
      const { owned } = await accessFor(member, program);
      if (owned || hasPaidAccess(member)) return bad("You already have AAPEX. Reload the page.", 409);
      const s = await stripe().checkout.sessions.create({
        mode: "payment",
        customer,
        line_items: [{ price_data: { currency: "usd", unit_amount: AAPEX_PRICE * 100, product_data: { name: "AAPEX · all 24 modules" } }, quantity: 1 }],
        discounts,
        success_url: `${env.siteUrl}/programs/aapex?joined=aapex`,
        cancel_url: `${env.siteUrl}/programs/aapex/2`,
        metadata: { member_id: member.id, kind: "preorder", program_id: program.id },
      });
      return ok({ url: s.url });
    }
    return bad("Unknown plan.");
  } catch (e) {
    return fail(e);
  }
}
