"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

/** Album gate: checkbox + named author of record. Modules publish one by one from their drafts. */
export function ProgramPublish({ slug, published }: { slug: string; published: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const [author, setAuthor] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function act(action: "publish" | "unpublish") {
    setBusy(true);
    setErr(null);
    try {
      await postJSON("/api/admin/programs", { slug, action, confirm, author_of_record: author });
      window.location.reload();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  if (published)
    return <button className="btn-line" disabled={busy} onClick={() => act("unpublish")}>{err ? "Retry" : "Unpublish journey"}</button>;
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="field w-[220px]">
        <label htmlFor={`aor-${slug}`}>Author of record</label>
        <input id={`aor-${slug}`} value={author} onChange={(e) => setAuthor(e.target.value)} />
      </div>
      <label className="flex gap-2 items-center text-[14px]" style={{ color: "var(--color-muted)" }}>
        <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} /> Approve narrative journey
      </label>
      <button className="btn-gold" disabled={busy || !confirm || !author.trim()} onClick={() => act("publish")}>{err ? "Retry" : "Publish journey"}</button>
      {err && <p role="alert" className="error m-0 w-full">{err}</p>}
    </div>
  );
}
