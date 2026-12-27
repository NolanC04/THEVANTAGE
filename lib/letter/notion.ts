import "server-only";
import { env, ConfigError } from "../env";
import type { Line } from "./seeds";

type Block = { id: string; type: string; has_children: boolean; last_edited_time: string } & Record<string, unknown>;

async function api(path: string, attempt = 0): Promise<{ results: Block[]; has_more: boolean; next_cursor: string | null }> {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${env.notionToken}`, "Notion-Version": "2022-06-28" },
    cache: "no-store",
  });
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 1000 * Number(res.headers.get("retry-after") ?? 1)));
    return api(path, attempt + 1);
  }
  if (!res.ok) throw new Error(`Notion read failed (${res.status}). Check that the page is shared with the integration.`);
  return res.json();
}

async function walk(id: string, out: Line[], depth: number) {
  let cursor: string | null = null;
  do {
    const page = await api(`blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`);
    for (const b of page.results) {
      const body = b[b.type] as { rich_text?: { plain_text: string }[]; cells?: { plain_text: string }[][] } | undefined;
      const rich = body?.rich_text ?? body?.cells?.flat() ?? [];
      const text = rich.map((t) => t.plain_text).join("");
      // One block can hold several soft-broken lines ("Module: X\nV1 ..."), so split them.
      for (const part of text.split("\n")) out.push({ id: b.id, text: part, heading: b.type.startsWith("heading_"), edited: b.last_edited_time });
      // Sub-pages and databases are separate sources; list them in NOTION_SOURCE_PAGES to include them.
      if (b.has_children && depth < 4 && b.type !== "child_page" && b.type !== "child_database") await walk(b.id, out, depth + 1);
    }
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
}

/** Every line of every source page, in page order. */
export async function sourceLines(): Promise<Line[]> {
  if (!env.notionToken) throw new ConfigError("NOTION_TOKEN");
  const out: Line[] = [];
  for (const id of env.notionSourcePages) await walk(id, out, 0);
  return out;
}
