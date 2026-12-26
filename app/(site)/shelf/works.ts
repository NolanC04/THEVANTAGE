/** Release status for the eight volumes and the two prices, as set by Nolan (24 and 25 Dec 2026). Server and page read the same list. */
export const BOOK_PRICE = 28;
export const SET_PRICE = 99;

export const WORKS = [
  "Coming May 2027", "Under Development", "Under Development", "Under Development",
  "Under Development", "Under Development", "Under Development", "Under Development",
];

export const SETS = {
  narrative: { name: "The Narrative Vantage, set of four", books: [0, 1, 2, 3] },
  nocturnes: { name: "Nocturnes, set of four", books: [4, 5, 6, 7] },
} as const;

export type BookItem = number | keyof typeof SETS;
