/**
 * A gap Nolan still has to fill. Previews and local builds show the [NOLAN: …] bracket so nothing is hidden from him;
 * production shows plain copy instead, so visitors never see an unfinished page. Nothing here invents a fact:
 * every fallback says the detail is coming, not what it is.
 */
export const showGaps = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";

export function Gap({ children, fallback, className = "bracket" }: { children: React.ReactNode; fallback: React.ReactNode; className?: string }) {
  return showGaps ? <span className={className}>{children}</span> : <>{fallback}</>;
}
