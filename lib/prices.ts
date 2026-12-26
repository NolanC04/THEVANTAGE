/** Program preorder prices, set by module count (Nolan's determinations). AAPEX is priced on its own; military and veterans take it free. */
export const AAPEX_PRICE = 350;
export const NOCTURNES_PRICE = 22;
export const COHORT_PRICE = 1200;
export const COHORT_FOUNDING_PRICE = 900;
/** Founding seats are sold at checkout only while this is on. The Launchpad page advertises the price either way. */
export const COHORT_FOUNDING_OPEN: boolean = false;

export function programPrice(slug: string, modules: number): number | null {
  if (slug === "aapex") return AAPEX_PRICE;
  if (modules <= 0) return null;
  return modules <= 7 ? 54 : modules <= 10 ? 89 : 119;
}
