import { BRAND } from "./paths";

/* The Vantage brand marks (12 Dec 2026), drawn from Nolan's approved lockup.
   tone "paper" for the survey sheets, "green" for evergreen grounds, "mono" to take the surrounding text colour. */
type Tone = "paper" | "green" | "mono";
const TONES: Record<Tone, { light: string; dark: string; word: string; sub: string }> = {
  paper: { light: "#C38A34", dark: "#94621F", word: "#001F11", sub: "#94621F" },
  green: { light: "#E3A645", dark: "#B9782A", word: "#FBE9C3", sub: "#D9A04A" },
  mono: { light: "currentColor", dark: "currentColor", word: "currentColor", sub: "currentColor" },
};

export function VMark({ size = 32, tone = "paper", title }: { size?: number; tone?: Tone; title?: string }) {
  const m = BRAND.mark, c = TONES[tone];
  return (
    <svg width={size} height={(size * m.h) / m.w} viewBox={`0 0 ${m.w} ${m.h}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: "block", flex: "none" }}>
      <path fill={c.light} d={m.light} />
      <path fill={c.dark} d={m.dark} opacity={tone === "mono" ? 0.82 : 1} />
    </svg>
  );
}

export function Lockup({ layout = "horizontal", tone = "paper", height = 44, className }: { layout?: "compact" | "horizontal" | "stacked"; tone?: Tone; height?: number; className?: string }) {
  const c = TONES[tone];
  if (layout === "compact") {
    const k = BRAND.compact;
    return (
      <svg className={className} height={height} width={(height * k.w) / k.h} viewBox={`0 0 ${k.w.toFixed(0)} ${k.h.toFixed(0)}`} role="img" aria-label="The Vantage" style={{ flex: "none" }}>
        <path fill={c.light} d={k.light} /><path fill={c.dark} d={k.dark} /><path fill={c.word} d={k.word} />
      </svg>
    );
  }
  if (layout === "horizontal") {
    const h = BRAND.horizontal;
    return (
      <svg className={className} height={height} width={(height * h.w) / h.h} viewBox={`0 0 ${h.w.toFixed(0)} ${h.h.toFixed(0)}`} role="img" aria-label="The Vantage by Langford" style={{ flex: "none" }}>
        <path fill={c.light} d={h.light} /><path fill={c.dark} d={h.dark} />
        <path fill={c.word} d={h.word} /><path fill={c.sub} d={h.sub} /><path stroke={c.sub} strokeWidth={2} d={h.rule} />
      </svg>
    );
  }
  const s = BRAND.stacked;
  return (
    <svg className={className} height={height} width={(height * s.w) / s.h} viewBox={`0 0 ${s.w.toFixed(0)} ${s.h.toFixed(0)}`} role="img" aria-label="The Vantage by Langford" style={{ flex: "none" }}>
      <path fill={c.light} d={s.light} /><path fill={c.dark} d={s.dark} />
      <path fill={c.word} d={s.the} /><path fill={c.word} d={s.word} /><path fill={c.sub} d={s.sub} /><path stroke={c.sub} strokeWidth={2.5} d={s.rule} />
    </svg>
  );
}
