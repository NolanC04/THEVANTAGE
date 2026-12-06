import { store } from "@/lib/airman/store";

/** The Field Manual: questions asked twice, answered once by Nolan (author of record). Published entries only. */
export default async function Manual() {
  const entries = (await store().list<{ id: string; question: string; answer: string; research: string | null; status: string; updated_at: string }>("field_manual", { status: "published" }, { column: "updated_at", ascending: false }));
  return (
    <main className="page" style={{ display: "grid", gap: 14 }}>
      <p className="k">FIELD MANUAL</p>
      <h1 style={{ fontSize: 22, margin: 0 }}>Questions asked twice, answered once.</h1>
      {entries.map((e) => (
        <details key={e.id} className="card">
          <summary style={{ fontWeight: 600, cursor: "pointer" }}>{e.question}</summary>
          <p style={{ whiteSpace: "pre-wrap" }}>{e.answer}</p>
          {e.research && <p className="help" style={{ margin: 0 }}>Research: {e.research}</p>}
        </details>
      ))}
      {!entries.length && <p className="help">No entries yet. When a question comes up twice in class, Nolan answers it here.</p>}
    </main>
  );
}
