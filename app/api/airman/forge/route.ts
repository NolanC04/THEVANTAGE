import { signedIn, HttpError } from "@/lib/airman/guard";
import { isAdmin, audit } from "@/lib/airman/auth";
import { propose, cleanContent } from "@/lib/airman/imports";
import { store } from "@/lib/airman/store";
import { modules } from "@/lib/airman/data";
import { code, phaseOf } from "@/lib/airman/program";
import { ok, bad, fail } from "@/lib/airman/api";
import { runForge, isOperation } from "@/lib/forge/core";
import { forgeMessage } from "@/lib/forge/parse";
import { impactByModule, SHIFT_ITEMS, MIN_GROUP, type FeedbackRow } from "@/lib/feedback";

export const maxDuration = 60;

/** Fields FORGE may propose for an AAPEX module. Closing Laws and facilitator-only drafts stay Nolan's. */
const WRITABLE = ["title", "arc", "dlo", "method", "materials", "focus_skill", "unit_outcome", "daily_rep", "hook", "learn_md", "fieldwork", "prompts", "reflect_prompt", "debrief", "summary", "science", "selfdebrief", "scene", "reads", "quick_check", "roleplay", "dilemmas", "framework", "check", "recall_prompt"];

/** FORGE for the military segment: evidence from this segment only; output is an import proposal with a diff. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!isAdmin(p)) throw new HttpError(403, "Admins only.");
    const b = await req.json();
    const n = Number(b.module);
    if (!Number.isInteger(n) || n < 1 || n > 24) throw new HttpError(400, "Pick a module, M01 to M24.");
    if (!isOperation(b.operation)) throw new HttpError(400, "Pick an operation.");
    const direction = typeof b.direction === "string" ? b.direction.slice(0, 4000) : "";
    const source = typeof b.source === "string" ? b.source.slice(0, 20000) : "";
    const db = store();
    const mod = (await modules()).find((m) => m.number === n);
    if (!mod) throw new HttpError(404, "That module doesn't exist yet.");

    // Evidence, in group numbers only.
    const [intakes, fb, entries, notes] = await Promise.all([
      db.list<{ user_id: string; ratings: number[] }>("intake"),
      db.list<FeedbackRow & { user_id: string }>("feedback", { module_number: n }),
      db.list<{ bridge_at: string | null; check_answers: unknown; sealed_at: string | null }>("module_entries", { module_number: n }),
      db.list<{ lineup: number; group_name: string; version: string; what: string; why: string | null }>("version_notes", { lineup: ((n - 1) % 8) + 1 }),
    ]);
    const [impact] = impactByModule(new Map(intakes.map((i) => [i.user_id, i.ratings])), fb.map((r) => ({ ...r, who: r.user_id })));
    const evidence: string[] = [];
    if (entries.length) evidence.push(`Progress: ${entries.length} started, ${entries.filter((e) => e.bridge_at).length} wrote the Bridge, ${entries.filter((e) => e.check_answers || e.sealed_at).length} finished.`);
    if (impact) {
      if (impact.n < MIN_GROUP) evidence.push(`After-checks: ${impact.n} so far (numbers open at ${MIN_GROUP}).`);
      else {
        evidence.push(`After-checks: ${impact.n}; worth my time ${impact.worth?.toFixed(1) ?? "—"} of 7.`);
        if (impact.shift) evidence.push(`Mean shift from baseline: ${SHIFT_ITEMS.map((it, k) => `${it.id} ${impact.shift![k] == null ? "—" : (impact.shift![k]! > 0 ? "+" : "") + impact.shift![k]!.toFixed(1)}`).join(", ")}.`);
        impact.fixes.slice(0, 12).forEach((t) => evidence.push(`Learner asked to change: "${t}"`));
      }
    }
    notes.slice(-6).forEach((v) => evidence.push(`Version note, lineup ${v.lineup} group ${v.group_name} ${v.version}: ${v.what}${v.why ? ` (why: ${v.why})` : ""}`));

    const result = await runForge({
      operation: b.operation, lane: "military", target: `AAPEX ${code(n)} · ${mod.content.title ?? "[NOLAN: title]"} (${phaseOf(n).name})`,
      current: mod.content, evidence, direction, source, writable: WRITABLE,
    });
    let proposals = 0;
    if (Object.keys(result.changes).length) {
      proposals = await propose(`FORGE · ${b.operation} · ${result.summary}`.slice(0, 300), [{ n, content: cleanContent(result.changes) as Record<string, unknown> }], p.id);
    }
    await audit(p, "forge.run", `module:${n}`, { operation: b.operation, proposals, prompt: result.promptSource });
    return ok({ ...result, proposals });
  } catch (e) {
    const fm = forgeMessage(e);
    return fm ? bad(fm.message, fm.status) : fail(e);
  }
}
