"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/programs", label: "Program Library" },
  { href: "/begin?next=/programs/aapex/1", label: "Free module", match: "/begin" },
  { href: "/cohort/join", label: "Join a Cohort", match: "/cohort" },
  { href: "/one-on-one", label: "Schedule a 1-on-1" },
  { href: "/organizations", label: "Organizations" },
];

/* The Vantage mark: the gold chevron V from the approved lockup (public/brand, 12 Dec 2026). */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/vantage-mark.png" width={size} height={Math.round(size * 0.653)} alt="" aria-hidden="true" style={{ display: "block" }} />
  );
}

export function Nav({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-20" style={{ borderBottom: "1px solid #1F2A3A", background: "#F2EEE3", color: "#1F2A3A" }}>
      <nav aria-label="Main" className="mx-auto max-w-[1280px] px-5 md:px-10 py-5 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 no-underline" style={{ color: "#1F2A3A" }}>
          <Mark size={40} />
          <span className="label text-[22px] tracking-[.14em] whitespace-nowrap">The Vantage</span>
        </Link>
        <button type="button" className="btn-line lg:hidden" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
        <div
          id="nav-links"
          className={`${open ? "flex" : "hidden"} lg:flex absolute lg:static left-0 right-0 top-full flex-col lg:flex-row lg:items-center gap-1 lg:gap-4 xl:gap-6 px-5 pb-6 lg:p-0 border-b lg:border-0`}
          style={{ background: "#F2EEE3", borderColor: "#1F2A3A" }}
        >
          {LINKS.map((l) => {
            const on = path.startsWith(l.match ?? l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)} className="label no-underline py-3 lg:py-0 text-[15px] xl:text-[16px] font-medium whitespace-nowrap" style={{ color: on ? "#6B1E2A" : "#1F2A3A" }}>
                {l.label}
              </Link>
            );
          })}
          <Link href={signedIn ? "/account" : "/begin"} className="btn-line mt-3 lg:mt-0 self-start" onClick={() => setOpen(false)}>
            {signedIn ? "Your desk" : "Sign in"}
          </Link>
        </div>
      </nav>
    </header>
  );
}
