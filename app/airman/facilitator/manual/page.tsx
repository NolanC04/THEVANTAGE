import { currentProfile, isAdmin } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { Form, ActionButton } from "@/components/airman/Form";

/** Field Manual editor: any question asked twice becomes an entry. Only Nolan (admin) writes and publishes. */
export default async function ManualAdmin() {
  const me = (await currentProfile())!;
  const entries = await store().list<{ id: string; question: string; answer: string; research: string | null; status: string; updated_at: string }>("field_manual", undefined, { column: "updated_at", ascending: false });
  const admin = isAdmin(me);
  return (
    <main className="page-wide" style={{ display: "grid", gap: 16 }}>
      {admin ? (
        <section className="card"><span className="k">NEW ENTRY · DRAFT</span>
          <Form endpoint="/api/airman/field-manual" reload submit="Save draft" fields={[
            { name: "question", label: "The question, as Airmen asked it", required: true },
            { name: "answer", label: "Your answer", type: "textarea", rows: 5, required: true },
            { name: "research", label: "The research behind it (source, year)", type: "textarea", rows: 2 },
          ]} />
        </section>
      ) : <p className="help">Only Nolan writes and publishes Field Manual entries. Note repeated questions in the run sheet.</p>}
      <section className="card"><span className="k">ENTRIES</span>
        {entries.map((e) => (
          <details key={e.id} className="card" style={{ marginTop: 8 }}>
            <summary style={{ cursor: "pointer" }}><b>{e.question}</b> · <i>{e.status}</i></summary>
            <p style={{ whiteSpace: "pre-wrap" }}>{e.answer}</p>
            {e.research && <p className="help">{e.research}</p>}
            {admin && <ActionButton ghost endpoint="/api/airman/field-manual" body={{ id: e.id, status: e.status === "published" ? "draft" : "published" }} label={e.status === "published" ? "Unpublish" : "Publish"} />}
          </details>
        ))}
        {!entries.length && <p className="help">No entries yet.</p>}
      </section>
    </main>
  );
}
