import "server-only";
import { store } from "./store";
import { DEFAULT_PRICES, type PriceBook } from "./prices";

/**
 * The prices in force. `ready` is false only while the site_prices table hasn't been created:
 * the starting amounts apply and the admin can't save yet. Any other failure is thrown, so
 * checkout never charges a starting amount in place of one that didn't load.
 */
export async function priceBook(): Promise<{ book: PriceBook; ready: boolean }> {
  try {
    const rows = await store().list<{ key: string; dollars: number }>("site_prices");
    return { book: { ...DEFAULT_PRICES, ...Object.fromEntries(rows.map((r) => [r.key, r.dollars])) } as PriceBook, ready: true };
  } catch (e) {
    if (/site_prices.*(does not exist|schema cache|could not find)|could not find.*site_prices/i.test((e as Error).message)) return { book: DEFAULT_PRICES, ready: false };
    throw e;
  }
}
export const prices = async () => (await priceBook()).book;
