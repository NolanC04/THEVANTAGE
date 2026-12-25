import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "@/components/AdminNav";
import { ActionForm } from "@/components/ActionForm";

export const metadata: Metadata = { title: "Publish a newsletter", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewsletterAdmin() {
  await requireAdmin("/admin/newsletter");
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
      <AdminNav />
      <h1 className="h2">This week&apos;s letter</h1>
      <p className="body mt-4">Publishing puts it on the newsletter page at once. It does not email subscribers.</p>
      <div className="mt-8">
        <ActionForm endpoint="/api/admin/newsletter" submit="Publish to the site" success="Published." fields={[{ name: "title", label: "Title" }, { name: "body_md", label: "Letter", type: "textarea", rows: 14 }]} />
      </div>
    </section>
  );
}
