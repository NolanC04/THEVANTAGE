import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "@/components/AdminNav";
import { ActionForm } from "@/components/ActionForm";
import { contacts } from "@/lib/mailing";
import { store } from "@/lib/store";
import { DraftNow, DraftCard } from "@/components/LetterDesk";
import type { LetterDraft } from "@/lib/letter/pipeline";

export const metadata: Metadata = { title: "Nolan's Narrative Vantage", robots: { index: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export default async function NewsletterAdmin() {
  await requireAdmin("/admin/newsletter");
  const all = await contacts();
  // The drafts table arrives with a migration; say so instead of breaking the page (and hiding the email tools).
  const drafts = await store()
    .list<LetterDraft>("letter_drafts", undefined, { column: "created_at", ascending: false })
    .then((rows) => rows.filter((d) => d.status !== "discarded"))
    .catch(() => null);
  const mailable = all.filter((c) => c.status === "subscribed").length;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
      <AdminNav />
      <h1 className="h2">Nolan&apos;s Narrative Vantage</h1>
      <p className="body mt-4">A draft arrives every Monday from your A+V page. Publishing puts it on the newsletter page and builds the video outline. Emailing it is the separate step below.</p>
      {drafts === null ? (
        <p role="alert" className="error mt-6">Drafts aren&apos;t switched on yet: the drafts table hasn&apos;t been created.</p>
      ) : (
        <>
          <div className="mt-8"><DraftNow /></div>
          <div className="mt-12">
            {drafts.length === 0 && <p className="body rule-top pt-6">No drafts yet.</p>}
            {drafts.map((d, i) => <DraftCard key={d.id} draft={d} open={i === 0} />)}
          </div>
        </>
      )}

      <h2 className="h2-sm mt-20">Write one yourself</h2>
      <div className="mt-8">
        <ActionForm endpoint="/api/admin/newsletter" submit="Publish to the site" success="Published. The video outline is building; reload to see it." fields={[{ name: "title", label: "Title" }, { name: "body_md", label: "Letter", type: "textarea", rows: 14 }]} />
      </div>

      <h2 className="h2-sm mt-20">Email the list</h2>
      <p className="body mt-4">Goes to the {mailable} who said yes to email, each with an unsubscribe link.</p>
      <div className="mt-8">
        <ActionForm endpoint="/api/admin/mail" submit={`Send to ${mailable}`} success="Sent." fields={[{ name: "subject", label: "Subject" }, { name: "body", label: "Message", type: "textarea", rows: 10 }]} />
      </div>

      <h2 className="h2-sm mt-20">Everyone who left an email · {all.length}</h2>
      <p className="body mt-4 text-[15px]">Only &quot;subscribed&quot; addresses receive newsletters. The others gave their email for something else.</p>
      <ul className="mt-6 p-0 list-none text-[15px]">
        {all.map((c) => (
          <li key={c.email} className="rule-top py-3 flex flex-wrap justify-between gap-2" style={{ overflowWrap: "anywhere" }}>
            <span>{c.email}</span>
            <span style={{ color: "var(--color-dim)" }}>{c.sources.join(", ")} · {c.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
