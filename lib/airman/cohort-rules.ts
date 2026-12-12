/**
 * Pure rules for cohorts, passphrases and material sets. No database here, so tests and
 * both sides of the app (admin route, facilitator class start) share one definition.
 */

/** A passphrase is a cohort's join code: 4 to 12 letters, digits or dashes, no leading/trailing dash. */
export const PASSPHRASE = /^[A-Z0-9][A-Z0-9-]{2,10}[A-Z0-9]$/;

export const normalizePassphrase = (raw: unknown) => String(raw ?? "").trim().toUpperCase().replace(/\s+/g, "-").slice(0, 12);

/** Roles a cohort passphrase may grant. Admin and rater are never handed out by a shared phrase. */
export const PASSPHRASE_ROLES = ["learner", "assistant", "comparison", "facilitator"] as const;
export type PassphraseRole = (typeof PASSPHRASE_ROLES)[number];

/** Lineups 1–8 from a list, a comma string, or ranges like "1-3". Deduped and sorted. */
export function parseLineups(raw: unknown): number[] {
  const parts: unknown[] = Array.isArray(raw) ? raw : String(raw ?? "").split(/[\s,]+/);
  const out = new Set<number>();
  for (const part of parts) {
    const s = String(part).trim();
    const range = /^(\d)\s*-\s*(\d)$/.exec(s);
    if (range) {
      const [a, b] = [Number(range[1]), Number(range[2])].sort((x, y) => x - y);
      for (let n = a; n <= b; n++) if (n >= 1 && n <= 8) out.add(n);
      continue;
    }
    const n = Number(s);
    if (s && Number.isInteger(n) && n >= 1 && n <= 8) out.add(n);
  }
  return [...out].sort((a, b) => a - b);
}

/** The lineup (1–8) a module belongs to: M01, M09, M17 are lineup 1. */
export const lineupOfModule = (n: number) => ((n - 1) % 8) + 1;

/**
 * Whether a cohort's material set allows these modules. An empty or unset set means
 * no restriction (the admin hasn't assigned material yet). Admins are never blocked.
 */
export function materialAllowed(lineups: number[] | null | undefined, modules: number[]): { ok: true } | { ok: false; outside: number[] } {
  if (!lineups || lineups.length === 0) return { ok: true };
  const outside = modules.filter((n) => !lineups.includes(lineupOfModule(n)));
  return outside.length ? { ok: false, outside } : { ok: true };
}
