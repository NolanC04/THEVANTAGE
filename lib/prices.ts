/**
 * Every advertised price, in whole dollars. These are the starting amounts (Nolan's determinations);
 * the admin can change any of them in /admin, and the pages and checkout both read the saved amount.
 * Military and veterans take AAPEX free.
 */
export const PRICE_FIELDS = [
  { key: "tier_short", label: "Program preorder, 7 modules or fewer", dollars: 54 },
  { key: "tier_standard", label: "Program preorder, 8 to 10 modules", dollars: 89 },
  { key: "tier_deep", label: "Program preorder, 11 modules or more", dollars: 119 },
  { key: "aapex", label: "AAPEX, all 24 modules", dollars: 350 },
  { key: "cohort", label: "Launchpad Cohort seat", dollars: 1200 },
  { key: "cohort_founding", label: "Founding member seat", dollars: 900 },
  { key: "one_on_one", label: "1-on-1 week", dollars: 3800 },
  { key: "nocturnes", label: "Nocturnes, Volume One", dollars: 22 },
  { key: "load_bearing", label: "A Load-Bearing Upbringing", dollars: 28 },
] as const;

export type PriceKey = (typeof PRICE_FIELDS)[number]["key"];
/** Saved amounts by key, plus `program:<slug>` for one program's own price and `founding_open` (1 = sold at checkout). */
export type PriceBook = Record<PriceKey, number> & Record<string, number>;

export const DEFAULT_PRICES = Object.fromEntries([...PRICE_FIELDS.map((f) => [f.key, f.dollars]), ["founding_open", 0]]) as PriceBook;

export const usd = (dollars: number) => `$${dollars.toLocaleString("en-US")}`;

/** The size-based price, before any price set on the program itself. */
export function tierPrice(book: PriceBook, modules: number): number | null {
  if (modules <= 0) return null;
  return modules <= 7 ? book.tier_short : modules <= 10 ? book.tier_standard : book.tier_deep;
}

export function programPrice(book: PriceBook, slug: string, modules: number): number | null {
  if (slug === "aapex") return book.aapex;
  return book[`program:${slug}`] ?? tierPrice(book, modules);
}
