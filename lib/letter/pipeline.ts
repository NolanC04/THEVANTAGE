import "server-only";
import { store } from "../store";
import { callClaude } from "../model-door";
import { checkPublic } from "../rules";
import { sourceLines } from "./notion";
import { toSeeds, pickSeed } from "./seeds";
import { LETTER_SYSTEM, OUTLINE_SYSTEM, parseLetter } from "./prompt";

export interface LetterDraft {
  id: string;
  week_key: string | null;
  seed_key: string | null;
  seed_title: string | null;
  title: string;
  body_md: string;
  status: "draft" | "published" | "discarded";
  library_slug: string | null;
  video_status: "none" | "building" | "ready" | "failed";
  video_outline: string | null;
  video_error: string | null;
  published_at: string | null;
  created_at: string;
}

const AUTHOR = "Nolan Langford";

/** Drafts one letter. With a week key it is safe to call twice: the second call returns the first draft. */
export async function draftLetter(opts: { week?: string; topic?: string } = {}): Promise<LetterDraft> {
  const db = store();
  if (opts.week) {
    const done = await db.get<LetterDraft>("letter_drafts", { week_key: opts.week });
    if (done) return done;
  }
  const past = await db.list<LetterDraft>("letter_drafts");
  const used = new Set(past.filter((d) => d.seed_key).map((d) => d.seed_key as string));
  const seeds = toSeeds(await sourceLines());
  const wanted = opts.topic?.toLowerCase();
  // A topic matches a module by name; anything else is treated as his own notes for this letter.
  const named = wanted ? seeds.find((s) => s.title.toLowerCase() === wanted) : null;
  const seed = opts.topic ? named : pickSeed(seeds, used, new Date());
  if (!opts.topic && !seed) throw new Error("No unused material was found on the source pages.");
  const material = seed
    ? `Program: ${seed.program}\nModule: ${seed.title}\nHis notes:\n${seed.notes}`
    : `His notes for this letter:\n${opts.topic}`;
  const reply = await callClaude({ system: LETTER_SYSTEM, messages: [{ role: "user", content: material }], maxTokens: 12000, requireComplete: true });
  if (!reply) throw new Error("The model returned an empty draft.");
  const { title, body_md } = parseLetter(reply, seed?.title ?? "Untitled letter");
  return db.insert<LetterDraft>("letter_drafts", {
    week_key: opts.week ?? null,
    seed_key: seed?.key ?? null,
    seed_title: seed ? `${seed.program} · ${seed.title}` : "Your notes",
    title,
    body_md,
    status: "draft",
    video_status: "none",
  });
}

/** Puts a letter on the site. Returns the rule findings instead when something blocks it. */
export async function publishLetter(id: string) {
  const db = store();
  const d = await db.get<LetterDraft>("letter_drafts", { id });
  if (!d) throw new Error("That draft no longer exists.");
  const findings = checkPublic({ title: d.title, body_md: d.body_md }, { aapexAllowed: false, authorOfRecord: AUTHOR });
  if (findings.length) return { findings };
  const published_at = d.published_at ?? new Date().toISOString();
  const slug = d.library_slug ?? `newsletter-${published_at.slice(0, 10)}-${d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
  await db.upsert("library_items", { kind: "newsletter", slug, title: d.title, body_md: d.body_md, tier_required: "public", status: "published", author_of_record: AUTHOR, published_at }, "slug");
  await db.update("letter_drafts", { id }, { status: "published", library_slug: slug, published_at, video_status: "building", video_error: null });
  return { findings: [] };
}

/** Builds the talking outline from the published letter. Failures are recorded and shown, never swallowed. */
export async function buildOutline(id: string) {
  const db = store();
  try {
    const d = await db.get<LetterDraft>("letter_drafts", { id });
    if (!d || d.status !== "published") return;
    const outline = await callClaude({ system: OUTLINE_SYSTEM, messages: [{ role: "user", content: `# ${d.title}\n\n${d.body_md}` }], maxTokens: 8000, requireComplete: true });
    if (!outline) throw new Error("The model returned an empty outline.");
    await db.update("letter_drafts", { id }, { video_outline: outline, video_status: "ready", video_error: null });
  } catch (e) {
    console.error(e);
    await db.update("letter_drafts", { id }, { video_status: "failed", video_error: (e as Error).message.slice(0, 300) });
  }
}
