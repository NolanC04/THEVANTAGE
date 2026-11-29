import Link from "next/link";
import type { Metadata } from "next";
import { SERIES, SERIES_NAME } from "@/lib/workbooks/registry";

export const metadata: Metadata = { title: SERIES_NAME, description: "Free weekend workbooks from The Vantage. Each one takes one skill from protecting what you have, to putting it to work, to taking it somewhere new." };

export default function Workbooks() {
  return (
    <div className="pt-[120px] md:pt-[150px] pb-[var(--section)]">
      <section className="wrap">
        <p className="eyebrow">The Library · Free workbooks</p>
        <h1 className="h2 mt-6 max-w-[18ch]">{SERIES_NAME}</h1>
        <p className="body mt-6 max-w-[38rem]">Eight workbooks, each built around one skill. Seven steps, one weekend, free. Every one moves through the same three stages: hold what you have, put it to work, then take it somewhere new.</p>
      </section>
      <section className="wrap section" aria-labelledby="series-h">
        <h2 id="series-h" className="sr-only">The series</h2>
        <ol className="grid gap-x-10 gap-y-12 p-0 m-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))" }}>
          {SERIES.map((s) => {
            const inner = (
              <>
                <p className={`eyebrow text-[11px]${s.status === "coming" ? " eyebrow-dim" : ""}`}>No. {s.number}{s.status === "live" ? " · Free" : " · Coming"}</p>
                <p className="title text-[30px] leading-[1.1] mt-3 mb-0" style={{ color: s.status === "live" ? "var(--color-text)" : "var(--color-muted)" }}>{s.title}</p>
                <p className="body mt-3 mb-0 text-[15px]">{s.promise}</p>
              </>
            );
            return (
              <li key={s.slug} className="rule-top pt-6">
                {s.status === "live" ? <Link href={`/library/workbooks/${s.slug}`} className="no-underline">{inner}</Link> : inner}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
