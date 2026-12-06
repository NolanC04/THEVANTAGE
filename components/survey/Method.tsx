/** Reflect. Reveal. Resolve. — the method of every module, on a survey sheet. */
const STEPS = [
  ["Reflect.", "Read the lesson and write your answer in the Almanac, the private book only you can open."],
  ["Reveal.", "The practice rep and the scenario show what you actually do, not what you meant to do."],
  ["Resolve.", "Decide what changes, record it, and carry it into the next module."],
] as const;

export function Method() {
  return (
    <section aria-labelledby="method-h" className="sheet">
      <div className="wrap py-20 md:py-28">
        <p className="sheet-label">Sheet 01 · The method</p>
        <h2 id="method-h" className="h2 mt-5 max-w-[18ch]">Every module works the same way.</h2>
        <ol className="grid mt-12 md:mt-16 p-0 list-none sheet-rule" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
          {STEPS.map(([t, d], i) => (
            <li key={t} className={`py-10 md:px-10 ${i > 0 ? "md:border-l border-[var(--color-ink)]" : "md:pl-0"} ${i < 2 ? "border-b md:border-b-0 border-[var(--color-ink-rule)]" : ""}`}>
              <span className="sheet-label">{String(i + 1).padStart(2, "0")}</span>
              <p className="title text-[44px] leading-none mt-4 mb-0">{t}</p>
              <p className="body mt-4 mb-0 text-[17px]">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
