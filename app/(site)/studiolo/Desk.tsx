"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJSON } from "@/lib/client-fetch";

export type Item = { id: string; kind: string; title: string; body: string | null; url: string | null };
const KINDS = ["Project", "Note", "Almanac", "Movie", "Video", "Music", "Other"];

export function Desk({ items, almanac }: { items: Item[]; almanac: { key: string; title: string; body: string }[] }) {
  const router = useRouter();
  const blank = { kind: "Project", title: "", url: "", body: "" };
  const [form, setForm] = useState(blank);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(body: Record<string, string>, done?: () => void) {
    setBusy(true);
    setError("");
    try {
      await postJSON("/api/studiolo", body);
      done?.();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const shown = filter === "All" ? items : items.filter((i) => i.kind === filter.toLowerCase());

  return (
    <>
      <form
        className="grid gap-6 md:grid-cols-2 mt-10"
        onSubmit={(e) => {
          e.preventDefault();
          send(form, () => setForm({ ...blank, kind: form.kind }));
        }}
      >
        <div className="field">
          <label htmlFor="kind">Kind</label>
          <select id="kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
            {KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        {form.kind === "Almanac" && almanac.length > 0 && (
          <div className="field md:col-span-2">
            <label htmlFor="entry">Bring in an Almanac entry</label>
            <select id="entry" defaultValue="" onChange={(e) => { const a = almanac.find((x) => x.key === e.target.value); if (a) setForm({ ...form, title: a.title.slice(0, 160), body: a.body.slice(0, 4000) }); }}>
              <option value="">Choose an entry</option>
              {almanac.map((a) => <option key={a.key} value={a.key}>{a.title}</option>)}
            </select>
          </div>
        )}
        <div className="field md:col-span-2">
          <label htmlFor="url">Link (optional)</label>
          <input id="url" inputMode="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        </div>
        <div className="field md:col-span-2">
          <label htmlFor="body">Notes (optional)</label>
          <textarea id="body" rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </div>
        <div><button className="btn-gold" disabled={busy}>{busy ? "Saving…" : "Place it"}</button></div>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="flex flex-wrap gap-2 mt-14" role="group" aria-label="Show">
        {["All", ...KINDS].map((k) => (
          <button key={k} type="button" className="btn-line" aria-pressed={filter === k} onClick={() => setFilter(k)}>{k}</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="body mt-8">Empty, and yours to fill.</p>
      ) : (
        <ol className="list-none p-0 mt-8 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))" }}>
          {shown.map((i) => (
            <li key={i.id} className="p-5 flex flex-col gap-3" style={{ border: "1.5px solid #001F11", background: "#FBF8F1" }}>
              <span className="mono text-[12px] uppercase">{i.kind}</span>
              <span className="title text-[24px]">{i.title}</span>
              {i.body && <p className="m-0 whitespace-pre-line text-[16px]">{i.body}</p>}
              {i.url && <a href={i.url} target="_blank" rel="noreferrer noopener">Open link</a>}
              <span className="flex gap-4 mt-auto">
                {filter === "All" && <button type="button" className="btn-line" disabled={busy} onClick={() => send({ action: "move", dir: "up", id: i.id })} aria-label={`Move ${i.title} earlier`}>↑</button>}
                {filter === "All" && <button type="button" className="btn-line" disabled={busy} onClick={() => send({ action: "move", dir: "down", id: i.id })} aria-label={`Move ${i.title} later`}>↓</button>}
                <button type="button" className="btn-line" disabled={busy} onClick={() => confirm(`Remove "${i.title}"?`) && send({ action: "delete", id: i.id })}>Remove</button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
