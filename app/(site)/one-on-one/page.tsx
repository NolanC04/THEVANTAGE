import { prices } from "@/lib/price-book";
import { usd } from "@/lib/prices";
import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";

export const metadata: Metadata = { title: "Schedule a 1-on-1", description: "One week, one hour a day, one to one with Nolan. By application." };

const P = "/images/paintings/";

export const dynamic = "force-dynamic";

export default async function OneOnOne() {
  const price = usd((await prices()).one_on_one);
  return (
    <>
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-14 md:pt-[88px] pb-8">
        <div className="grid md:grid-cols-[1.15fr_1fr] gap-12 md:gap-16 items-center">
          <div className="flex flex-col gap-7">
            <p className="mono text-[13px] tracking-[.12em] m-0" style={{ color: "#3A3A38" }}>FOR OWNERS AND PROFESSIONALS · ONE TO ONE · BY APPLICATION</p>
            <h1 className="m-0 font-medium text-[clamp(48px,6vw,80px)] leading-[.98]">Author the next chapter, with someone across the table.</h1>
            <p className="m-0 text-[22px] leading-[1.45] max-w-[34ch]" style={{ color: "#3A3A38" }}>One week for owners and professionals, and for people set on becoming one. You leave with your Almanac: a written assessment of your life and a personal projection plan. Seats are few, so it starts with an application.</p>
            <div><a className="btn-gold" href="#apply">Apply · {price} for the week</a></div>
          </div>
          <div className="plate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={P + "open-book-quill.jpg"} alt="Oil painting: an open book with a quill resting across its pages" style={{ aspectRatio: "4 / 3" }} />
            <div className="plate-caption"><span>THE BLANK PAGE</span><span>ONE TO ONE</span></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how" className="wrap section">
        <h2 id="how" className="h2">Application, conversation, projection</h2>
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
        <p className="title mt-12 mb-0 text-[30px]">One week. One hour a day. {price}.</p>
        <p className="body mt-3 text-[15px]">Nothing is charged with your application.</p>
      </section>

      <section aria-labelledby="keep" className="wrap section grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div>
          <p className="mono text-[13px] tracking-[.12em] m-0" style={{ color: "#3A3A38" }}>WHAT YOU LEAVE WITH</p>
          <h2 id="keep" className="h2 mt-4">Your Almanac.</h2>
          <p className="body mt-6">A written document put together for you: where the different parts of your life stand today, and a personal plan for where they go next. It is yours to keep.</p>
        </div>
        <div className="p-8 md:p-10 flex flex-col gap-8" style={{ background: "#F2EEE3", color: "#001F11", border: "1.5px solid #001F11", boxShadow: "0 30px 50px -34px #000" }}>
          <p className="mono text-[12px] tracking-[.14em] m-0">THE ALMANAC · PREPARED FOR YOU</p>
          {[
            ["Part one", "The assessment", "The different areas of your life, written out plainly: your strengths, values and capabilities."],
            ["Part two", "The projection plan", "Where you are headed and the path between here and there."],
          ].map(([k, t, d]) => (
            <div key={k} className="pt-5" style={{ borderTop: "1px solid #001F11" }}>
              <p className="mono text-[12px] tracking-[.1em] m-0">{k.toUpperCase()}</p>
              <p className="title text-[30px] mt-2 mb-2">{t}</p>
              <p className="m-0 text-[17px] leading-[1.5]">{d}</p>
            </div>
          ))}
        </div>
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
