// Phase 0 check page: every approved token rendered, for a 390px no-horizontal-scroll test.
export const metadata = { title: "Tokens", robots: { index: false } };
const TOKENS = [
  ["ground (paper)", "#F2EEE3"], ["surface", "#F7F4EC"], ["accent (burgundy)", "#6B1E2A"], ["text (evergreen)", "#001F11"], ["body-muted", "#3A3A38"],
  ["dim", "#55534D"], ["rule", "#001F11"], ["rule-faint", "#CFC7B3"], ["tan", "#C8A97E"], ["brass", "#A8842C"], ["field", "#0B2E1F"], ["error", "#8A2D1C"],
];
export default function Tokens() {
  return (
    <section className="wrap pt-14 md:pt-20 pb-24">
      <p className="eyebrow">Theme tokens</p>
      <h1 className="display mt-6">Author the life you were built for.</h1>
      <h2 className="h2 mt-10">Section heading</h2>
      <p className="body mt-6">Body copy in Jost, 17px, line-height 1.8, body-muted.</p>
      <p className="quote text-[32px] mt-6">Italic quote in Cormorant.</p>
      <ul className="grid gap-4 mt-10 p-0 list-none" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(150px, 100%), 1fr))" }}>
        {TOKENS.map(([n, hex]) => (
          <li key={n}>
            <div className="h-16 border border-[var(--color-rule)]" style={{ background: hex }} />
            <p className="text-[13px] mt-2 mb-0">{n}</p>
            <p className="text-[12px] m-0" style={{ color: "var(--color-dim)" }}>{hex}</p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-6 mt-10"><a className="btn-gold" href="#">Primary</a><a className="btn-line" href="#">Outline</a></div>
      <div className="field mt-10 max-w-[420px]"><label htmlFor="t">Input</label><input id="t" /></div>
      <p className="error">Inline error text.</p>
    </section>
  );
}
