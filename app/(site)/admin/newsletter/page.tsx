import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "@/components/AdminNav";
import { ActionForm } from "@/components/ActionForm";
import { contacts } from "@/lib/mailing";

export const metadata: Metadata = { title: "Publish a newsletter", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewsletterAdmin() {
  await requireAdmin("/admin/newsletter");
  const all = await contacts();
  const mailable = all.filter((c) => c.status === "subscribed").length;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
      <AdminNav />
      <h1 className="h2">This week&apos;s letter</h1>
      <p className="body mt-4">Publishing puts it on the newsletter page at once. Emailing it is the separate step below.</p>
      <div className="mt-8">
        <ActionForm endpoint="/api/admin/newsletter" submit="Publish to the site" success="Published." fields={[{ name: "title", label: "Title" }, { name: "body_md", label: "Letter", type: "textarea", rows: 14 }]} />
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
