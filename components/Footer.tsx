import Link from "next/link";

export function Footer() {
  return (
    <footer style={{ borderTop: "1px solid #1F2A3A", color: "#3A3A38" }}>
      <div className="mx-auto max-w-[1280px] px-5 md:px-10 pt-10 pb-14 flex flex-col gap-3.5 text-[16px] leading-[1.55]">
        <p className="m-0">The Vantage is education and personal development. It is not a clinical or counseling service, and it does not replace one.</p>
        <p className="m-0">In crisis? Call or text <strong style={{ color: "#1F2A3A" }}>988</strong> (Suicide and Crisis Lifeline, US). Veterans, press 1.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-6 label text-[15px] font-medium">
          <Link href="/newsletter">Newsletter</Link>
          <Link href="/military">Military and veterans</Link>
          <Link href="/organizations">Organizations</Link>
        </nav>
        <p className="m-0 mono text-[12px]">© 2026 THE VANTAGE BY LANGFORD</p>
      </div>
    </footer>
  );
}
