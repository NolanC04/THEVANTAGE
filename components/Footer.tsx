import { Community } from "./Community";
import Link from "next/link";
import { Lockup } from "@/components/brand/Brand";

export function Footer() {
  return (
    <footer style={{ borderTop: "1px solid #001F11", color: "#3A3A38" }}>
      <div className="mx-auto max-w-[1280px] px-5 md:px-10 pt-10 pb-14 flex flex-col gap-3.5 text-[16px] leading-[1.55]">
        <Lockup height={52} className="mb-3 max-w-full h-auto" />
        <nav aria-label="Footer" className="flex flex-wrap gap-6 label text-[15px] font-medium">
          <Link href="/newsletter">Newsletter</Link>
          <Community compact />
          <Link href="/military">Military and veterans</Link>
          <Link href="/organizations">Organizations</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <p className="m-0 mono text-[12px]">© 2026 THE VANTAGE BY LANGFORD</p>
      </div>
    </footer>
  );
}
