/** Who The Vantage is for, with the Hillel epigraph (borrowed and cited, not an original framework). */
export function Independents() {
  return (
    <section aria-labelledby="independents-h" className="sheet">
      <div className="wrap py-20 md:py-28 grid md:grid-cols-2 gap-12 md:gap-20 items-start">
        <div>
          <p className="sheet-label">Sheet 03 · Who this is for</p>
          <h2 id="independents-h" className="h2 mt-5">The Independents.</h2>
          <p className="body mt-6 mb-0 max-w-[32rem]">
            You think for yourself, you&apos;ve read widely, and you don&apos;t quite fit anywhere. The Vantage gives you the fundamentals, then trains you to find your own variables.
          </p>
        </div>
        <figure className="m-0 sheet-rule pt-8">
          <blockquote className="quote m-0 text-[clamp(26px,2.6vw,34px)] leading-[1.35]" style={{ color: "var(--color-ink)" }}>
            If I am not for myself, who will be for me? If I am only for myself, what am I? And if not now, when?
          </blockquote>
          <figcaption className="sheet-label mt-6">Hillel the Elder · Pirkei Avot 1:14</figcaption>
        </figure>
      </div>
    </section>
  );
}
