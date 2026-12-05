"use client";
import { useState } from "react";
import { postJSON } from "@/lib/client-fetch";

/** Edit a draft's lesson in place before publishing, e.g. to write its human-authored Closing Law. */
export function DraftEditor({ id, body }: { id: string; body: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(body);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    setErr(null);
    try {
      await postJSON("/api/admin/publish", { id, action: "edit", body_md: text });
      window.location.reload();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  if (!open) return <button className="btn-line mt-10" onClick={() => setOpen(true)}>Edit this lesson</button>;
  return (
    <div className="mt-10 rule-top pt-8 grid gap-4">
      <div className="field">
        <label htmlFor={`body-${id}`}>Lesson (Markdown)</label>
        <textarea id={`body-${id}`} rows={28} value={text} onChange={(e) => setText(e.target.value)} style={{ fontFamily: "ui-monospace, monospace", fontSize: 14, lineHeight: 1.6 }} />
      </div>
      {err && <p role="alert" className="error m-0">{err}</p>}
      <div className="flex flex-wrap gap-6">
        <button className="btn-gold" disabled={busy} onClick={save}>{err ? "Retry save" : "Save draft"}</button>
        <button className="btn-line" disabled={busy} onClick={() => { setText(body); setOpen(false); }}>Cancel</button>
      </div>
    </div>
  );
}
