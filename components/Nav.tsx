"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Lockup, VMark } from "@/components/brand/Brand";

const LINKS = [
  { href: "/programs", label: "Program Library" },
  { href: "/launchpad", label: "Launchpad" },
  { href: "/begin?next=/programs/aapex/1", label: "Free module", match: "/begin" },
  { href: "/cohort/join", label: "Join a Cohort", match: "/cohort" },
  { href: "/one-on-one", label: "Schedule a 1-on-1" },
  { href: "/organizations", label: "Organizations" },
];

/* Kept for older imports: the brand V. */
export function Mark({ size = 30 }: { size?: number }) {
  return <VMark size={size} />;
}

export function Nav({ signedIn, admin = false }: { signedIn: boolean; admin?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-20" style={{ borderBottom: "1px solid #001F11", background: "#F2EEE3", color: "#001F11" }}>
      <nav aria-label="Main" className="mx-auto max-w-[1280px] px-5 md:px-10 py-5 flex items-center justify-between gap-4">
        <Link href="/" aria-label="The Vantage, home" className="flex items-center no-underline" style={{ color: "#001F11" }}>
          <Lockup layout="compact" height={34} className="hidden sm:block" />
          <Lockup layout="compact" height={28} className="sm:hidden" />
        </Link>
        <button type="button" className="btn-line lg:hidden" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
        <div
          id="nav-links"
          className={`${open ? "flex" : "hidden"} lg:flex absolute lg:static left-0 right-0 top-full flex-col lg:flex-row lg:items-center gap-1 lg:gap-4 xl:gap-6 px-5 pb-6 lg:p-0 border-b lg:border-0`}
          style={{ background: "#F2EEE3", borderColor: "#001F11" }}
        >
          {LINKS.map((l) => {
            const on = path.startsWith(l.match ?? l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)} className="label no-underline py-3 lg:py-0 text-[15px] xl:text-[16px] font-medium whitespace-nowrap" style={{ color: on ? "#6B1E2A" : "#001F11" }}>
                {l.label}
              </Link>
            );
          })}
          {admin && (
            <Link href="/airman/admin" onClick={() => setOpen(false)} className="label no-underline py-3 lg:py-0 text-[15px] xl:text-[16px] font-medium whitespace-nowrap" style={{ color: "#6B1E2A" }}>
              Admin
            </Link>
          )}
          <Link href={signedIn ? "/account" : "/begin"} className="btn-line mt-3 lg:mt-0 self-start" onClick={() => setOpen(false)}>
            {signedIn ? "Your desk" : "Sign in"}
          </Link>
        </div>
      </nav>
    </header>
  );
}
