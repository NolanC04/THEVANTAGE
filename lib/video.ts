/**
 * A module's teaching video (the "verse"), recorded by Nolan.
 * Hosting: unlisted YouTube for now, embedded through youtube-nocookie.com so nothing loads (and no cookie is set)
 * until the viewer presses play. A self-hosted MP4 (e.g. Vercel Blob or Mux later) uses `src` instead of `youtube`.
 */
export interface ModuleVideo {
  youtube?: string; // the 11-character YouTube video id (unlisted)
  src?: string; // https URL of an MP4 file, when not on YouTube
  title: string;
  minutes?: number;
  recorded?: string; // YYYY-MM-DD
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/** Accepts a bare id or any common YouTube URL; returns the id or null. */
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (YT_ID.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return YT_ID.test(u.pathname.slice(1)) ? u.pathname.slice(1) : null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && YT_ID.test(v)) return v;
      const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
      return m ? m[1] : null;
    }
  } catch {
    /* not a URL */
  }
  return null;
}

/** Validates an incoming video object (imports, admin edits). Returns a clean copy or an error message. */
export function parseVideo(v: unknown): { ok: true; video: ModuleVideo } | { ok: false; error: string } {
  if (!v || typeof v !== "object") return { ok: false, error: "video must be an object" };
  const o = v as Record<string, unknown>;
  const title = typeof o.title === "string" ? o.title.trim() : "";
  if (!title) return { ok: false, error: "video.title is required" };
  const out: ModuleVideo = { title };
  if (typeof o.youtube === "string") {
    const id = youtubeId(o.youtube);
    if (!id) return { ok: false, error: "video.youtube is not a YouTube id or link" };
    out.youtube = id;
  }
  if (typeof o.src === "string") {
    try {
      const u = new URL(o.src);
      if (u.protocol !== "https:") return { ok: false, error: "video.src must be https" };
      out.src = u.toString();
    } catch {
      return { ok: false, error: "video.src is not a URL" };
    }
  }
  if (!out.youtube && !out.src) return { ok: false, error: "video needs youtube or src" };
  if (typeof o.minutes === "number" && o.minutes > 0 && o.minutes < 240) out.minutes = Math.round(o.minutes);
  if (typeof o.recorded === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.recorded)) out.recorded = o.recorded;
  return { ok: true, video: out };
}

export const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
export const posterUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
