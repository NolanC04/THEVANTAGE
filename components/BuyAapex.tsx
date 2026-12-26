import { PostButton } from "./PostButton";
import { env } from "@/lib/env";
import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";

/** One payment for the whole program, offered once the free first module is open to them. */
export async function BuyAapex() {
  const price = usd((await prices()).aapex);
  if (!env.stripeSecret) return <p className="body m-0">AAPEX is {price}. Online payment isn&apos;t switched on yet.</p>;
  return <PostButton endpoint="/api/checkout" body={{ plan: "aapex" }} label={`Buy AAPEX · ${price}`} />;
}
