/** Service status asked on every cohort application (Nolan, 9 Dec 2026). */
export const SERVICE = [
  ["active_duty", "Active duty"],
  ["guard_reserve", "Guard / Reserve"],
  ["civilian", "Civilian"],
] as const;
export type Service = (typeof SERVICE)[number][0];
export const isService = (v: unknown): v is Service => SERVICE.some(([k]) => k === v);
export const serviceLabel = (v: string | null | undefined) => SERVICE.find(([k]) => k === v)?.[1] ?? "—";
/** True when an insert failed only because the service column isn't migrated yet. */
export const missingServiceColumn = (e: unknown) => /service/i.test(String((e as Error)?.message ?? "")) && /column|schema/i.test(String((e as Error)?.message ?? ""));
