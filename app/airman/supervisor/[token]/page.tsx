import { store } from "@/lib/airman/store";
import { Form } from "@/components/airman/Form";
import { Footer } from "@/components/airman/Footer";
import { SUPERVISOR_ITEMS, SUPERVISOR_SCALE, SUPERVISOR_WAVES, hashToken } from "@/lib/airman/verification";

export const dynamic = "force-dynamic";
export const metadata = { title: "Supervisor rating" };

type Link = { id: string; wave: string; expires_at: string; used_at: string | null };

/** Public, no sign-in. The supervisor rates observed behavior; the page never shows the learner's answers or results. */
export default async function SupervisorRating({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const link = await store().get<Link>("supervisor_links", { token_hash: hashToken(token) });
  const label = SUPERVISOR_WAVES.find(([w]) => w === link?.wave)?.[1];
  const note = !link
    ? "This link isn't valid. Ask the facilitator for a new one."
    : link.used_at
      ? "This rating was already sent. Thank you."
      : Date.parse(link.expires_at) < Date.now()
        ? "This link has expired. Ask the facilitator for a new one."
        : !SUPERVISOR_ITEMS.length
          ? "The rating isn't open yet. You'll get the same link to use when it opens."
          : null;
  return (
    <>
      <main className="page" style={{ display: "grid", gap: 14 }}>
        <p className="k">SUPERVISOR RATING{label ? ` · ${label.toUpperCase()}` : ""}</p>
        <h1 style={{ fontSize: 24, margin: 0 }}>About three minutes.</h1>
        <p style={{ margin: 0 }}>A member of your team agreed to have you rate what you observe at work. Answer from what you&apos;ve seen, not what you&apos;ve heard. Reports show group averages only; your answers are never shown to the person you rate.</p>
        <p className="help" style={{ margin: 0 }}>Unofficial program resource. Voluntary. Not an evaluation, and not part of any official record.</p>
        {note ? (
          <p className="card" style={{ margin: 0 }}>{note}</p>
        ) : (
          <div className="card">
            <Form endpoint="/api/airman/supervisor" submit="Send rating" success="Sent. Thank you." extra={{ token }} fields={SUPERVISOR_ITEMS.map((q, i) => ({
              name: `r${i}`, label: q, type: "select" as const, required: true,
              options: [["", "Choose one"], ...SUPERVISOR_SCALE.map(([n, t]) => [String(n), `${n} · ${t}`] as [string, string])],
            }))} />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
