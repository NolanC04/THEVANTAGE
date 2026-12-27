import type { Metadata } from "next";
import { publishedLibrary } from "@/lib/content";
import { ActionForm } from "@/components/ActionForm";
import { renderMarkdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Nolan's Narrative Vantage", description: "A weekly letter from Nolan Langford, and every one before it." };
export const dynamic = "force-dynamic";

const day = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default async function Newsletter({ searchParams }: { searchParams: Promise<{ confirmed?: string; invalid?: string; unsubscribed?: string }> }) {
  const sp = await searchParams;
  const issues = (await publishedLibrary()).filter((i) => i.kind === "newsletter");
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)] max-w-[760px]">
      <p className="eyebrow">Nolan&apos;s Narrative Vantage</p>
      <h1 className="h2 mt-6">{issues.length ? "This week's letter." : "Letters from the studio."}</h1>
      {issues.length === 0 && <p className="body mt-8">The first issue is in the studio.</p>}
      {issues.map((i, n) => (
        <article key={i.id} className="rule-top mt-10 pt-8">
          <p className="eyebrow eyebrow-dim">{n === 0 ? "Latest · " : ""}{i.published_at ? day(i.published_at) : ""}</p>
          <h2 className="h2-sm mt-3">{i.title}</h2>
          <div className="body letter mt-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(i.body_md ?? "") }} />
        </article>
      ))}
      <div className="rule-top mt-16 pt-10">
        <h2 className="h2-sm">Get it by email</h2>
        {sp.confirmed && <p role="status" className="title text-[24px] mt-6">Confirmed. You&apos;re on the list.</p>}
        {sp.unsubscribed && <p role="status" className="title text-[24px] mt-6">You&apos;re off the list.</p>}
        {sp.invalid && <p role="alert" className="error mt-6">That link is no longer valid.</p>}
        <div className="mt-8">
          <ActionForm endpoint="/api/subscribe" submit="Subscribe" success="Check your inbox to confirm." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
        </div>
      </div>
    </section>
  );
}
