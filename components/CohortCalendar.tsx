import Link from "next/link";
import { Gap } from "@/components/Gap";
import type { CalendarEntry } from "@/lib/cohort-calendar";

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** A year at a glance: which months a cohort starts, military (free) and civilian. Months without one stay quiet. */
export function CohortCalendar({ months, entries, tone = "paper" }: { months: string[]; entries: CalendarEntry[]; tone?: "paper" | "tan" }) {
  const civilian = entries.some((e) => e.track === "civilian" && months.includes(e.month));
  const cell = tone === "tan" ? "#F2EEE3" : "#FBF8F1";
  return (
    <figure className="m-0 flex flex-col gap-3" aria-label="Cohort calendar for the next twelve months">
      <div className="grid gap-1.5 grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {months.map((m, i) => {
          const [y, mo] = m.split("-").map(Number);
          const here = entries.filter((e) => e.month === m);
          const showYear = i === 0 || mo === 1;
          return (
            <div key={m} className="flex flex-col gap-1.5 p-2.5 min-h-[92px]" style={{ background: here.length ? "#FFFFFF" : cell, border: `1px solid ${here.length ? "#001F11" : "#CFC7B3"}` }}>
              <span className="mono text-[12px] tracking-[.1em]" style={{ color: "#3A3A38" }}>{MONTH[mo - 1].toUpperCase()}{showYear ? ` ${y}` : ""}</span>
              {here.map((e) => (
                <Link key={e.label + e.month} href={e.href} className="no-underline flex flex-col px-2 py-1.5 text-[14px] leading-[1.25]" style={e.track === "military" ? { background: "#0B2E1F", color: "#F2EEE3" } : { background: "#6B1E2A", color: "#F2EEE3" }}>
                  <span>{e.label}</span>
                  <span className="mono text-[11px] tracking-[.08em]" style={{ color: "#C8A97E" }}>{e.track === "military" ? `${e.date ? `${day(e.date).toUpperCase()} · ` : ""}MILITARY ONLY · FREE` : e.date ? `CIVILIAN · STARTS ${day(e.date).toUpperCase()}` : "CIVILIAN"}</span>
                </Link>
              ))}
            </div>
          );
        })}
      </div>
      <figcaption className="flex flex-wrap gap-x-5 gap-y-1.5 items-center mono text-[12px] tracking-[.08em]">
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-block w-3 h-3" style={{ background: "#0B2E1F" }} />MILITARY AND VETERANS ONLY · FREE</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-block w-3 h-3" style={{ background: "#6B1E2A" }} />CIVILIAN COHORT</span>
        {!civilian && <span><Gap className="bracket" fallback={<>CIVILIAN DATES ANNOUNCED SOON · <Link href="/cohort#apply">APPLY TO HEAR FIRST</Link></>}>[NOLAN: add civilian cohort dates on /admin]</Gap></span>}
      </figcaption>
    </figure>
  );
}
