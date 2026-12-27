/** The two first editions on the Shelf (Nolan, 26 Dec 2026). Jacket copy is from his Vantage Collection design file (25 Dec 2026). */
export const WORKS = [
  {
    slug: "load-bearing",
    title: "A Load-Bearing Upbringing",
    status: "Coming May 2027",
    price: "load_bearing",
    href: null,
    head: "Who raises you once you’re grown?",
    body: [
      "There comes a day when the person who used to check your work leaves you to it. What you do with the next hour has a great deal to do with the rest of your upbringing.",
      "How much weight should you take on, and when? Nolan Langford explores how a well-timed responsibility and a correction taken to heart can prepare you to carry a life you haven’t yet imagined.",
    ],
  },
  {
    slug: "nocturnes-1",
    title: "Nocturnes, Volume One",
    status: "Under Development",
    price: "nocturnes",
    href: "/nocturnes",
    head: "How much of your peace is dependent upon what you have yet to discover?",
    body: [
      "In suspecting disturbances, we often continue to dismiss them. We dismiss them until they demand our punitive attention.",
      "There is a peculiar generosity afforded to a man who has yet to discover the circumstances of his existence. He is permitted to enjoy his surroundings, entertain his ambitions and make arrangements for a future whose availability he has never had sufficient reason to question.",
      "And then something disturbs him.",
      "Something that has been there considerably longer than his awareness of it.",
    ],
  },
] as const;

export type Work = (typeof WORKS)[number];
