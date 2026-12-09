/** Pull the one JSON object out of FORGE's answer (fenced or bare). Throws a readable error otherwise. */
export function extractJson(text: string): Record<string, unknown> {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  try {
    const v = JSON.parse(raw);
    if (v && typeof v === "object" && !Array.isArray(v)) return v;
  } catch {}
  throw new Error("FORGE answered, but not in the expected shape. Run it again; if it repeats, narrow the direction.");
}

/** FORGE may only touch the fields the lane allows; anything else it returns is dropped. */
export const pickWritable = (changes: unknown, writable: string[]) =>
  Object.fromEntries(Object.entries((changes && typeof changes === "object" ? changes : {}) as Record<string, unknown>).filter(([k]) => writable.includes(k)));

/** Errors FORGE should show as they are (missing key, model refusal, unreadable answer), rather than a generic failure. */
export function forgeMessage(e: unknown): { message: string; status: number } | null {
  if (!(e instanceof Error)) return null;
  if (e.message.startsWith("Not configured:")) return { message: `${e.message} FORGE needs ANTHROPIC_API_KEY in Vercel.`, status: 503 };
  if (e.message.startsWith("Model call failed") || e.message.startsWith("FORGE ") || e.message.startsWith("Sealed lane")) return { message: e.message, status: 502 };
  return null;
}
