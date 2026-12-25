/** The red strip on anything not released yet. */
export function UnderDevelopment({ label = "Under Development" }: { label?: string }) {
  return (
    <span className="block w-full text-center uppercase font-bold text-[12px] tracking-[.22em] py-1.5 px-2" style={{ background: "#B3121B", color: "#FFFFFF" }}>
      {label}
    </span>
  );
}
