import "server-only";
import { callClaude, lockedPrompt } from "../model-door";
import { FORGE_DRAFT_PROMPT } from "./prompt";
import { extractJson, pickWritable } from "./parse";

/**
 * FORGE: the material-development agent behind both admin desks.
 * It reads a piece of material plus the evidence around it (learner feedback in group numbers, version notes,
 * Nolan's direction, new source material) and proposes a revision. It never writes canon: every run lands as a
 * proposal in the existing review queue, and nothing changes until Nolan approves it there (the merge gate).
 */
import { OPERATIONS_PUBLIC as OPERATIONS } from "./operations";
export { OPERATIONS };
export type OperationId = (typeof OPERATIONS)[number]["id"];
export const isOperation = (x: unknown): x is OperationId => OPERATIONS.some((o) => o.id === x);

export interface ForgeInput {
  operation: OperationId;
  /** "military" writes AAPEX module fields for /airman; "vantage" writes a self-paced lesson for The Vantage. */
  lane: "military" | "vantage";
  target: string; // human label, e.g. "AAPEX M05 · Balance Your Thinking"
  current: unknown; // the material as it stands
  evidence: string[]; // already aggregated, no names
  direction: string; // Nolan's instruction for this run
  source: string; // new information pasted in (may be empty)
  writable: string[]; // the only fields FORGE may return
}

export interface ForgeResult {
  summary: string;
  rationale: string;
  evidence_used: string[];
  gaps: string[];
  changes: Record<string, unknown>;
  promptSource: "locked" | "draft";
}

/** The locked FORGE prompt lives in NolanC04/SIGNETOPS (cowork-prompts/forge.md). Until it's added there, the in-repo draft runs, and the desk says so. */
async function system(): Promise<{ text: string; source: "locked" | "draft" }> {
  try {
    return { text: await lockedPrompt("cowork-prompts/forge.md"), source: "locked" };
  } catch {
    return { text: FORGE_DRAFT_PROMPT, source: "draft" };
  }
}

export async function runForge(i: ForgeInput): Promise<ForgeResult> {
  const op = OPERATIONS.find((o) => o.id === i.operation)!;
  const sys = await system();
  const user = [
    `LANE: ${i.lane === "military" ? "Military segment (AAPEX, free, facilitated). Never mention The Vantage." : "The Vantage (civilian programs)."}`,
    `TARGET: ${i.target}`,
    `OPERATION: ${op.label}: ${op.does}`,
    `NOLAN'S DIRECTION:\n${i.direction || "(none given; act on the evidence)"}`,
    `EVIDENCE (group numbers only):\n${i.evidence.length ? i.evidence.map((e) => `- ${e}`).join("\n") : "- No feedback yet for this piece."}`,
    `NEW SOURCE MATERIAL:\n${i.source || "(none)"}`,
    `WRITABLE FIELDS (return only these, only the ones you change): ${i.writable.join(", ")}`,
    `CURRENT MATERIAL (JSON):\n${JSON.stringify(i.current, null, 1).slice(0, 24000)}`,
    `Answer with one JSON object only: {"summary": string, "rationale": string, "evidence_used": string[], "gaps": string[], "changes": { <field>: <new value> }}`,
  ].join("\n\n");
  const text = await callClaude({ system: sys.text, messages: [{ role: "user", content: user }], maxTokens: 3500 });
  const j = extractJson(text);
  const changes = pickWritable(j.changes, i.writable);
  return {
    summary: String(j.summary ?? ""),
    rationale: String(j.rationale ?? ""),
    evidence_used: Array.isArray(j.evidence_used) ? j.evidence_used.map(String) : [],
    gaps: Array.isArray(j.gaps) ? j.gaps.map(String) : [],
    changes,
    promptSource: sys.source,
  };
}
