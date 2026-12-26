import "server-only";
import { env } from "./env";
import { prices } from "./price-book";

export type Offer = "library" | "cohort" | "cohort_founding";

/** An offer can be bought only once Stripe is set up; until then the button becomes "Get notified". */
export async function salesOpen(offer: Offer): Promise<boolean> {
  if (!env.stripeSecret) return false;
  if (offer === "library") return Boolean(env.priceLibrary);
  if (offer === "cohort") return true;
  return (await prices()).founding_open === 1;
}
