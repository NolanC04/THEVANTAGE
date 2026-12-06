import { CLAIM_STAGES, CURRENT_STAGE } from "@/lib/claims";

/** Proof over promises: the public claims ladder on a survey sheet, marked at the stage the results ledger supports. */
export function ClaimsLadder() {
  return (
    <section aria-labelledby="proof-h" className="sheet">
      <div className="wrap py-20 md:py-28">
        <p className="sheet-label">Sheet 02 · The claims ladder</p>
        <h2 id="proof-h" className="h2 mt-5">Proof over promises.</h2>
        <p className="body mt-6 max-w-[36rem]">
          We say only what the results ledger supports. Every public claim climbs this ladder, and null results are published too.
        </p>
        <ol className="grid mt-12 md:mt-16 p-0 list-none border border-[var(--color-ink)]" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
          {CLAIM_STAGES.map((s) => {
            const here = s.n === CURRENT_STAGE;
            const reached = s.n <= CURRENT_STAGE;
            return (
              <li
                key={s.n}
                aria-current={here ? "step" : undefined}
                className="p-8 md:p-10 flex flex-col justify-end gap-3 min-h-[220px] border-[var(--color-ink)] [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0 md:[&:not(:last-child)]:border-r"
                style={{ background: here ? "var(--color-paper-2)" : "transparent", boxShadow: here ? "inset 0 1px 0 rgba(31,42,58,.12)" : undefined }}
              >
                <span className="sheet-label">Stage {s.n}{here ? " · We are here" : ""}</span>
                <span className="title text-[34px] leading-none" style={{ color: reached ? "var(--color-ink)" : "var(--color-ink-muted)" }}>{s.name}</span>
                <span className="text-[16px]" style={{ color: reached ? "var(--color-ink)" : "var(--color-ink-muted)" }}>{s.line}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
