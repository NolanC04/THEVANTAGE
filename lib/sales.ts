import "server-only";
import { env } from "./env";

export type Offer = "library" | "cohort" | "cohort_founding";

/** An offer can be bought only once Stripe and its price are set; until then the button becomes "Get notified". */
export function salesOpen(offer: Offer): boolean {
  if (!env.stripeSecret) return false;
  if (offer === "library") return Boolean(env.priceLibrary);
  if (offer === "cohort") return Boolean(env.priceCohort);
  return Boolean(env.priceCohortFounding);
}
