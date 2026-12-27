/** Pure logic: turn source-page lines into letter seeds, and pick this week's. No I/O, so it is tested directly. */
export interface Line {
  id: string;
  text: string;
  heading: boolean;
  edited: string; // ISO time the block last changed
}

export interface Seed {
  key: string;
  title: string;
  program: string;
  notes: string;
  edited: string;
}

/** Sections that record decisions about NOT using material. Nothing under them is ever drafted. */
const CLOSED = /\b(held|flagged|blocked|deferred|protocol|reconciliation|coverage triage|routing)\b/i;
/** Never a source for a public letter, whatever section it sits in. */
const NEVER = /hurried\s+heart|\baapex\b|spend-once/i;
const BOUNDARY = /^(module:|program\s+\d+\s*:|independent video)/i;

export function toSeeds(lines: Line[]): Seed[] {
  const seeds: Seed[] = [];
  let program = "";
  let closed = false;
  let cur: Seed | null = null;
  const flush = () => {
    if (cur && cur.notes.trim().length >= 80 && !NEVER.test(`${cur.title}\n${cur.notes}`)) seeds.push({ ...cur, notes: cur.notes.trim().slice(0, 4000) });
    cur = null;
  };
  for (const l of lines) {
    const text = l.text.trim();
    if (!text) continue;
    if (l.heading && !BOUNDARY.test(text)) {
      flush();
      closed = CLOSED.test(text);
      continue;
    }
    const p = /^program\s+\d+\s*:\s*(.+)$/i.exec(text);
    if (p) {
      flush();
      closed = false;
      program = p[1].trim();
      continue;
    }
    if (closed) continue;
    const m = /^module:\s*(.+)$/i.exec(text);
    if (m) {
      flush();
      const title = m[1].trim();
      cur = { key: `${program}/${title}`.toLowerCase(), title, program, notes: "", edited: l.edited };
      continue;
    }
    if (cur) {
      cur.notes += `${text}\n`;
      if (l.edited > cur.edited) cur.edited = l.edited;
    }
  }
  flush();
  return seeds;
}

/** Freshly edited material first (the newest thinking), then down the library in page order. Never repeats. */
export function pickSeed(seeds: Seed[], used: Set<string>, now: Date): Seed | null {
  const open = seeds.filter((s) => !used.has(s.key));
  const weekAgo = new Date(now.getTime() - 8 * 86400_000).toISOString();
  const fresh = open.filter((s) => s.edited >= weekAgo).sort((a, b) => b.edited.localeCompare(a.edited));
  // A bulk edit touches everything at once; that says nothing about what is new, so keep page order.
  return (fresh.length && fresh.length < open.length / 4 ? fresh[0] : open[0]) ?? null;
}

/** ISO week, e.g. 2026-W53. */
export function weekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const jan1 = Date.UTC(t.getUTCFullYear(), 0, 1);
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t.getTime() - jan1) / 86400_000 + 1) / 7)).padStart(2, "0")}`;
}
