import "server-only";
import { env } from "./env";
import { COHORT_FOUNDING_OPEN } from "./prices";

export type Offer = "library" | "cohort" | "cohort_founding";

/** An offer can be bought only once Stripe is set up; until then the button becomes "Get notified". */
export function salesOpen(offer: Offer): boolean {
  if (!env.stripeSecret) return false;
  if (offer === "library") return Boolean(env.priceLibrary);
  if (offer === "cohort") return true;
  return COHORT_FOUNDING_OPEN;
}
