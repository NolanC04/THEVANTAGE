import { randomUUID } from "crypto";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail } from "@/lib/api";
import { programBySlug, tracklist } from "@/lib/content";
import { runForge, isOperation } from "@/lib/forge/core";
import { isMuchShorter } from "@/lib/publish";
import { forgeMessage } from "@/lib/forge/parse";
import { impactByModule, SHIFT_ITEMS, MIN_GROUP, type FeedbackRow } from "@/lib/feedback";

export const maxDuration = 60;
const WRITABLE = ["title", "one_line", "gene_question", "body_md"];
const AUTHOR = "Nolan Langford";

/**
 * FORGE for The Vantage: evidence from civilian tables only. The revision lands in the same draft queue as
 * Studiolo lessons (studiolo.vantage/1, self-paced lesson), so it publishes only through the author-of-record gate.
 */
export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!m || !isAdmin(m)) return bad("Admins only.", 403);
    const b = await req.json();
    if (!isOperation(b.operation)) return bad("Pick an operation.");
    const program = await programBySlug(String(b.program ?? "").slice(0, 80));
    const n = Number(b.module);
    if (!program || !Number.isInteger(n)) return bad("Pick a program and a module.");
    const mods = await tracklist(program.id, true);
    const mod = mods.find((x) => x.number === n);
    if (!mod) return bad("That module doesn't exist yet.", 404);
    const direction = typeof b.direction === "string" ? b.direction.slice(0, 4000) : "";
    const source = typeof b.source === "string" ? b.source.slice(0, 20000) : "";

    const db = store();
    const [intakes, fb, sealed] = await Promise.all([
      db.list<{ member_id: string; ratings: number[] }>("intake"),
      db.list<FeedbackRow & { member_id: string }>("feedback", { program_slug: program.slug, module_number: n }),
      db.count("almanac_entries", { program_slug: program.slug, module_number: n }),
    ]);
    const [impact] = impactByModule(new Map(intakes.map((i) => [i.member_id, i.ratings])), fb.map((r) => ({ ...r, who: r.member_id })));
    const evidence: string[] = [];
    if (sealed) evidence.push(`${sealed} member${sealed === 1 ? "" : "s"} finished and sealed this module.`);
    if (impact) {
      if (impact.n < MIN_GROUP) evidence.push(`After-checks: ${impact.n} so far (numbers open at ${MIN_GROUP}).`);
      else {
        evidence.push(`After-checks: ${impact.n}; worth my time ${impact.worth?.toFixed(1) ?? "—"} of 7.`);
        if (impact.shift) evidence.push(`Mean shift from baseline: ${SHIFT_ITEMS.map((it, k) => `${it.id} ${impact.shift![k] == null ? "—" : (impact.shift![k]! > 0 ? "+" : "") + impact.shift![k]!.toFixed(1)}`).join(", ")}.`);
        impact.fixes.slice(0, 12).forEach((t) => evidence.push(`Member asked to change: "${t}"`));
      }
    }

    // Work from the newest text: the published lesson, or else the newest unpublished draft for this module.
    const drafts = (await db.list<{ payload: { piece?: { program?: string; module_number?: number }; body_md?: string }; received_at: string }>("import_drafts", { status: "draft" }))
      .filter((d) => d.payload?.piece?.program?.toUpperCase() === program.word.toUpperCase() && d.payload.piece.module_number === n)
      .sort((a, b) => b.received_at.localeCompare(a.received_at));
    // An early outline left in the queue must not stand in for a full lesson.
    const newest = drafts[0]?.payload.body_md;
    const unpublished = newest && !isMuchShorter(newest, mod.body_md) ? newest : mod.body_md;
    const current = { title: mod.title, gene_question: mod.gene_question, body_md: (mod.status === "published" ? mod.body_md : null) ?? unpublished ?? "" };
    const result = await runForge({
      operation: b.operation, lane: "vantage", target: `${program.word} module ${String(n).padStart(2, "0")} · ${mod.title}`,
      current: { ...current, thesis: program.thesis, family: program.family }, evidence, direction, source, writable: WRITABLE,
    });
    let draftId: string | null = null;
    if (Object.keys(result.changes).length) {
      const c = result.changes as Record<string, string>;
      const pkgId = `forge-${randomUUID()}`;
      const payload = {
        schema: "studiolo.vantage/1", package_id: pkgId, version: 1,
        piece: { id: pkgId, title: c.title ?? mod.title, program: program.word, module_number: n, one_line: c.one_line ?? null, gene_question: c.gene_question ?? mod.gene_question ?? null },
        format: "self-paced lesson", body_md: c.body_md ?? current.body_md, assets: [], author_of_record: AUTHOR, approved_at: new Date().toISOString(),
        forge: { operation: b.operation, summary: result.summary, rationale: result.rationale, evidence_used: result.evidence_used, gaps: result.gaps, prompt: result.promptSource, base_body_md: current.body_md },
      };
      const row = await db.insert<{ id: string }>("import_drafts", { package_id: pkgId, version: 1, schema: "studiolo.vantage/1", payload, status: "draft", received_at: new Date().toISOString() });
      draftId = row.id;
    }
    return ok({ ...result, draftId });
  } catch (e) {
    const fm = forgeMessage(e);
    return fm ? bad(fm.message, fm.status) : fail(e);
  }
}
