/** FORGE operations, shared by the desk (client) and the engine (server). */
export const OPERATIONS_PUBLIC = [
  { id: "refine", label: "Refine", does: "Tighten what's there: clearer wording, better examples, fixes learners asked for. Same structure." },
  { id: "adapt", label: "Adapt", does: "Re-aim the same material at a different audience or setting you name, keeping its thesis." },
  { id: "add", label: "Add", does: "Add what's missing: a dilemma, an example, a framework step, a research note, from your direction or source." },
  { id: "dissect", label: "Dissect", does: "Break a dense part into smaller, clearer steps or questions without changing what it teaches." },
  { id: "overhaul", label: "Overhaul", does: "Rebuild the piece from its aim up when the evidence says it isn't landing." },
  { id: "remove", label: "Remove", does: "Cut what isn't earning its place: repetition, weak sections, anything the evidence says to drop." },
  { id: "place", label: "Place new info", does: "Take new material you paste in and fold it into this piece where it fits best, or say plainly that it doesn't fit here." },
] as const;
