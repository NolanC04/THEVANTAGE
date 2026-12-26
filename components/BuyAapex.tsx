import { PostButton } from "./PostButton";
import { env } from "@/lib/env";
import { AAPEX_PRICE } from "@/lib/prices";

/** One payment for the whole program, offered once the free first module is open to them. */
export function BuyAapex() {
  if (!env.stripeSecret) return <p className="body m-0">AAPEX is ${AAPEX_PRICE}. Online payment isn&apos;t switched on yet.</p>;
  return <PostButton endpoint="/api/checkout" body={{ plan: "aapex" }} label={`Buy AAPEX · $${AAPEX_PRICE}`} />;
}
