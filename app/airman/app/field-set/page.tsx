import Link from "next/link";
import { notFound } from "next/navigation";
import { currentProfile } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { Form, ActionButton } from "@/components/airman/Form";
import { lineupContent, openFieldSets, type FieldSet, type PeerReply } from "@/lib/airman/fieldsets";
import { peerTargets, standbyUsed } from "@/lib/airman/cycle";
import { code, trio, gap } from "@/lib/airman/program";

/** Field set (Operating Model v1.0): private reflection + a short action post for the group, then two peer replies. */
export default async function FieldSetPage({ searchParams }: { searchParams: Promise<{ l?: string }> }) {
  const k = Number((await searchParams).l);
  if (!Number.isInteger(k) || k < 1 || k > 8) notFound();
  const p = (await currentProfile())!;
  const db = store();
  const [open, content, mine] = await Promise.all([openFieldSets(p), lineupContent(k), db.list<FieldSet>("field_sets", { user_id: p.id })]);
  if (!open.includes(k))
    return (
      <main className="page">
        <p className="k">FIELD SET · LINEUP {k}</p>
        <h1 style={{ fontSize: 22 }}>This field set opens when your lineup&apos;s class closes.</h1>
        <Link className="btn" href="/airman/app">Back to modules</Link>
      </main>
    );
  const fs = content?.field_set;
  const done = mine.find((f) => f.lineup === k && !f.standby);
  const standby = mine.find((f) => f.lineup === k && f.standby);
  const passUsed = standbyUsed(mine, new Date().getUTCFullYear());
  const group = done ? (await db.list<FieldSet>("field_sets", { lineup: k, standby: false })).filter((f) => f.class_id === done.class_id && !f.nolan_only) : [];
  const targets = done ? peerTargets(group.map((f) => f.user_id), p.id) : [];
  const [replies, people] = await Promise.all([db.list<PeerReply>("peer_feedback"), db.list<{ id: string; anon_id: string; display_name: string | null }>("profiles")]);
  const who = (id: string) => { const x = people.find((q) => q.id === id); return x?.display_name ?? x?.anon_id ?? "A peer"; };
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <p className="k">FIELD SET · LINEUP {k}{content ? ` · ${content.name.toUpperCase()}` : ""} · {trio(k).map(code).join(" · ")}</p>
      <h1 style={{ fontSize: 22, margin: 0 }}>{content?.hook ?? gap(`Lineup ${k} name and hook`)}</h1>
      <div className="card" style={{ display: "grid", gap: 6 }}>
        <span className="k">THE SITUATION</span><p style={{ margin: 0 }}>{fs?.situation ?? gap("field set situation")}</p>
        <span className="k">THE ACTION</span><p style={{ margin: 0 }}>{fs?.action ?? gap("field set action")}</p>
      </div>
      {done ? (
        <div className="card-activity" style={{ display: "grid", gap: 8 }}>
          <span className="k">SUBMITTED {new Date(done.submitted_at).toLocaleDateString()}</span>
          <p className="serif" style={{ fontSize: 18, margin: 0 }}>{done.action_post}</p>
          <p className="help" style={{ margin: 0 }}>{done.nolan_only ? "Shared with Nolan only." : "Your action post is visible to your group. Your reflection stays private."}</p>
        </div>
      ) : (
        <div className="card-activity" style={{ display: "grid", gap: 10 }}>
          <span className="k">PRIVATE REFLECTION · ONLY YOU AND GENE</span>
          <Form endpoint="/api/airman/field-set" extra={{ lineup: k }} submit="Submit field set" fields={[
            ...(fs?.reflection ?? ["What happened, and what did you learn?"]).map((q, i) => ({ name: `r${i}`, label: q, type: "textarea" as const, rows: 3, required: true })),
            { name: "action_post", label: fs?.action_post ?? "Action post: what you did and what happened, in one to three sentences.", type: "textarea" as const, rows: 2, required: true, help: "Your group sees this. Leave out anything you'd rather keep private." },
            { name: "nolan_only", label: "This involves someone in my group: share the action post with Nolan only", type: "checkbox" as const },
          ]} />
          {standby ? <p className="help" style={{ margin: 0 }}>Standby pass used for this lineup. Submit here once you&apos;re ready.</p>
            : passUsed ? <p className="help" style={{ margin: 0 }}>Your standby pass for this year is used. If this one can&apos;t happen, tell Nolan.</p>
            : <ActionButton ghost endpoint="/api/airman/field-set" body={{ lineup: k, standby: true }} label="Use my standby pass (once a year): bring this to the following lineup" />}
        </div>
      )}
      {done && (
        <section style={{ display: "grid", gap: 12 }}>
          <h2 style={{ fontSize: 18, margin: 0 }}>Your two peers</h2>
          <p className="help" style={{ margin: 0 }}>Three boxes, about the work, never the person.</p>
          {targets.length === 0 && <p className="help">Your peers&apos; posts appear here as they come in.</p>}
          {targets.map((uid) => {
            const post = group.find((f) => f.user_id === uid)!;
            const replied = replies.some((r) => r.field_set_id === post.id && r.author_id === p.id);
            return (
              <div key={uid} className="card" style={{ display: "grid", gap: 8 }}>
                <span className="k">{who(uid)}</span>
                <p className="serif" style={{ fontSize: 18, margin: 0 }}>{post.action_post}</p>
                {replied ? <p className="help" style={{ margin: 0 }}>Replied.</p> : (
                  <Form endpoint="/api/airman/peer" extra={{ field_set_id: post.id }} reload submit="Send feedback" fields={[
                    { name: "did", label: "What did they actually do? (one sentence)", required: true },
                    { name: "worked", label: "One thing that worked, and why", type: "textarea", rows: 2, required: true },
                    { name: "question", label: "One question you'd ask them", required: true },
                  ]} />
                )}
              </div>
            );
          })}
          <h2 style={{ fontSize: 18, margin: "8px 0 0" }}>Replies to your post</h2>
          {replies.filter((r) => r.field_set_id === done.id).map((r) => (
            <div key={r.id} className="card" style={{ display: "grid", gap: 4 }}>
              <span className="k">{who(r.author_id)}</span>
              <p style={{ margin: 0 }}><b>What you did:</b> {r.did}</p>
              <p style={{ margin: 0 }}><b>What worked:</b> {r.worked}</p>
              <p style={{ margin: 0 }}><b>Their question:</b> {r.question}</p>
            </div>
          ))}
          {!replies.some((r) => r.field_set_id === done.id) && <p className="help" style={{ margin: 0 }}>None yet.</p>}
        </section>
      )}
    </main>
  );
}
