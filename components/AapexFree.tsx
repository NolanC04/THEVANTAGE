import Link from "next/link";

/** The military copy of AAPEX: gold outline, gold FREE ribbon across the corner. */
export function AapexFree({ href }: { href: string }) {
  return (
    <Link href={href} className="relative block overflow-hidden no-underline p-8 md:p-10" style={{ background: "#001F11", color: "#F2EEE3", border: "4px solid #C8A13A", outline: "1.5px solid #F0D688", outlineOffset: -10 }}>
      <span aria-label="Free" className="absolute font-bold text-center" style={{ top: 30, right: -58, width: 220, transform: "rotate(45deg)", background: "linear-gradient(180deg,#F0D688,#C8A13A)", color: "#001F11", fontSize: 28, letterSpacing: ".24em", padding: "6px 0", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }}>FREE</span>
      <span className="block mono text-[12px]" style={{ color: "#F0D688" }}>MILITARY AND VETERANS</span>
      <span className="block label font-bold text-[56px] leading-none mt-4">AAPEX</span>
      <span className="block text-[19px] mt-3 max-w-[30ch]">24 modules across three phases. The full program, at no cost.</span>
    </Link>
  );
}
