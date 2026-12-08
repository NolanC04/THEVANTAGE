import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";

export const metadata: Metadata = { title: "Schedule a 1-on-1", description: "Paideia self-authorship, one to one, by application." };

const P = "/images/paintings/";

export default function OneOnOne() {
  return (
    <>
      <section className="relative min-h-[80svh] md:min-h-[720px] flex flex-col overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-img absolute inset-0 w-full h-full object-cover" src={P + "open-book-quill.jpg"} alt="An open book with a quill resting across its pages" />
        <div className="scrim" />
        <div className="hero-copy wrap relative mt-auto pb-16 md:pb-28">
          <p className="eyebrow">Paideia · One to one · By application</p>
          <h1 className="display mt-6 max-w-[14ch]">Author the next chapter, with someone across the table.</h1>
          <p className="body mt-6 max-w-[34rem]" style={{ color: "var(--color-text)" }}>A life path projection built on your strengths, values and capabilities. Seats are few, so it starts with an application.</p>
          <a className="btn-line mt-8" href="#apply">Apply</a>
        </div>
      </section>

      <section aria-labelledby="how" className="wrap section">
        <h2 id="how" className="h2">From application to first session</h2>
        <ol className="grid gap-10 mt-16 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
          {[
            ["I", "Apply", "Three honest answers. Nolan reads every one."],
            ["II", "Conversation", "A short call to see if one-to-one is the right fit."],
            ["III", "Projection", "Where you stand, where you're headed, and the path between."],
          ].map(([n, t, d]) => (
            <li key={n} className="rule-top pt-8">
              <p className="title text-[28px] m-0" style={{ color: "var(--color-gold)" }}>{n}</p>
              <p className="title text-[28px] mt-3 mb-0">{t}</p>
              <p className="body mt-3 text-[16px]">{d}</p>
            </li>
          ))}
        </ol>
        <p className="body mt-12 text-[15px]">
          Terms <span className="bracket">[NOLAN: price, session count and cadence]</span>
        </p>
      </section>

      <section id="apply" aria-labelledby="apply-h" style={{ background: "var(--color-surface)" }}>
        <div className="wrap section grid md:grid-cols-[1fr_1.3fr] gap-16">
          <div>
            <h2 id="apply-h" className="h2">Apply for a 1-on-1</h2>
            <p className="body mt-6">Nolan reads every application and replies personally. Nothing is booked until you both agree it fits.</p>
          </div>
          <ActionForm
            endpoint="/api/one-on-one"
            columns={2}
            submit="Send application"
            success="Received. Nolan reads every application and will reply."
            fields={[
              { name: "name", label: "Your name", autoComplete: "name" },
              { name: "email", label: "Email", type: "email", autoComplete: "email" },
              { name: "age_range", label: "Age range (optional)", required: false },
              { name: "where_now", label: "Where you stand now", type: "textarea" },
              { name: "where_headed", label: "Where you want to be headed", type: "textarea" },
              { name: "why_now", label: "Why now", type: "textarea" },
            ]}
          />
        </div>
      </section>
    </>
  );
}
