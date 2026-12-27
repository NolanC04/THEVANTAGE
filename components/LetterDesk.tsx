"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { postJSON } from "@/lib/client-fetch";
import { renderMarkdown } from "@/lib/markdown";
import type { LetterDraft } from "@/lib/letter/pipeline";

/** Models often skip the blank line between a heading, a list and a plain line; the renderer needs it. */
const spaced = (md: string) => md.replace(/^(#{1,3} .+)$/gm, "\n$1\n").replace(/^([-*] .+)\n(?![-*] )/gm, "$1\n\n");

/** One request at a time, with the failure shown beside the button that caused it. */
function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function run(label: string, body: Record<string, string>) {
    setBusy(label);
    setError("");
    try {
      await postJSON("/api/admin/letter", body);
    } catch (e) {
      setError((e as Error).message);
    }
    router.refresh();
    setBusy("");
  }
  return { busy, error, run };
}

export function DraftNow() {
  const { busy, error, run } = useAction();
  const [topic, setTopic] = useState("");
  return (
    <div className="grid gap-5">
      <div className="field">
        <label htmlFor="topic">Module name or your own notes (leave empty to take the next one)</label>
        <textarea id="topic" rows={2} value={topic} onChange={(e) => setTopic(e.target.value)} />
      </div>
      <div>
        <button type="button" className="btn-gold" disabled={!!busy} onClick={() => run("draft", { action: "draft", topic })}>
          {busy ? "Drafting… a few minutes" : "Draft now"}
        </button>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  );
}

export function DraftCard({ draft, open }: { draft: LetterDraft; open: boolean }) {
  const { busy, error, run } = useAction();
  const router = useRouter();
  const [title, setTitle] = useState(draft.title);
  const [body, setBody] = useState(draft.body_md);
  const gaps = (`${title}\n${body}`.match(/\[NOLAN[^\]]*\]/g) ?? []).length;
  const words = body.split(/\s+/).filter(Boolean).length;
  const building = draft.video_status === "building";

  useEffect(() => {
    if (!building) return;
    const t = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(t);
  }, [building, router]);

  const send = (action: string) => run(action, { action, id: draft.id, title, body_md: body });

  return (
    <details className="rule-top py-6" open={open}>
      <summary className="cursor-pointer">
        <span className="title text-[24px]">{draft.title}</span>
        <span className="block text-[13px] mt-1" style={{ color: draft.status === "draft" ? "var(--color-gold)" : "var(--color-dim)" }}>
          {draft.status === "draft" ? "Waiting for you" : "Published"} · {draft.seed_title} · {new Date(draft.created_at).toLocaleDateString("en-US")}
        </span>
      </summary>
      <div className="grid gap-6 mt-6">
        <div className="field">
          <label htmlFor={`t-${draft.id}`}>Title</label>
          <input id={`t-${draft.id}`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`b-${draft.id}`}>Letter · {words} words · {gaps ? `${gaps} gap${gaps === 1 ? "" : "s"} for you` : "no gaps left"}</label>
          <textarea id={`b-${draft.id}`} rows={18} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-4">
          <button type="button" className="btn-gold" disabled={!!busy || gaps > 0} onClick={() => send("publish")}>
            {busy === "publish" ? "Publishing…" : draft.status === "published" ? "Publish changes" : "Publish"}
          </button>
          <button type="button" className="btn-line" disabled={!!busy} onClick={() => send("save")}>{busy === "save" ? "Saving…" : "Save"}</button>
          {draft.status === "draft" && <button type="button" className="btn-line" disabled={!!busy} onClick={() => send("discard")}>Discard</button>}
        </div>
        {gaps > 0 && <p className="body text-[15px] m-0">Publishing unlocks when every [NOLAN: …] is filled or cut.</p>}
        {error && <p role="alert" className="error">{error}</p>}
        {draft.status === "published" && (
          <div className="rule-top pt-6">
            <h3 className="title text-[24px] m-0">Video outline</h3>
            {building && <p role="status" className="body mt-3">Building from the published letter…</p>}
            {draft.video_status === "failed" && <p role="alert" className="error">The outline did not build: {draft.video_error}</p>}
            {draft.video_outline && <div className="talk mt-2 text-[17px]" dangerouslySetInnerHTML={{ __html: renderMarkdown(spaced(draft.video_outline)) }} />}
            <button type="button" className="btn-line mt-4" disabled={!!busy} onClick={() => send("outline")}>
              {draft.video_status === "failed" || building ? "Retry" : "Rebuild outline"}
            </button>
          </div>
        )}
      </div>
    </details>
  );
}
