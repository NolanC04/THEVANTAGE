// Checks a workbook save before it reaches the Almanac. Pure, so tests can run it.
import { workbookBySlug, fieldIds, entryId } from "./registry.ts";

export const MAX_WORKBOOK_BYTES = 40_000;
const MAX_ANSWER = 4000;

export type CleanWorkbookSave = { framework_id: string; module_number: null; data: { answers: Record<string, string | number | boolean>; step: number }; summary: string };

export function cleanWorkbookSave(body: unknown): { ok: true; value: CleanWorkbookSave } | { ok: false; error: string; status: number } {
  const b = (body ?? {}) as Record<string, unknown>;
  const w = typeof b.slug === "string" ? workbookBySlug(b.slug) : null;
  if (!w) return { ok: false, error: "That workbook isn't open.", status: 404 };
  const raw = b.answers;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, error: "Nothing to save yet.", status: 400 };
  if (JSON.stringify(raw).length > MAX_WORKBOOK_BYTES) return { ok: false, error: "That's more than one workbook can hold. Trim a few answers and save again.", status: 413 };
  const allowed = fieldIds(w);
  const answers: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!allowed.has(k)) continue;
    if (typeof v === "string") { const t = v.slice(0, MAX_ANSWER); if (t.trim()) answers[k] = t; }
    else if (typeof v === "boolean") { if (v) answers[k] = true; }
    else if (typeof v === "number" && Number.isFinite(v)) answers[k] = v;
  }
  if (Object.keys(answers).length === 0) return { ok: false, error: "Nothing to save yet. Answer one question first.", status: 400 };
  const step = typeof b.step === "number" && Number.isInteger(b.step) && b.step >= 0 && b.step < w.steps.length ? b.step : 0;
  const summary = typeof b.summary === "string" ? b.summary.trim().slice(0, 1000) : "";
  return { ok: true, value: { framework_id: entryId(w.slug), module_number: null, data: { answers, step }, summary } };
}
