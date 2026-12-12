import type { Metadata } from "next";
import "./airman.css";

// The Airman Vantage: the facilitated, free military segment of The Vantage (internal name).
// Publicly it is "Military and veterans"; it never shows The Vantage's prices or paid offers.
export const metadata: Metadata = {
  title: { default: "AAPEX · Military and veterans", template: "%s · AAPEX" },
  description: "Hybrid intellects and hybrid athletes. A free, voluntary, off-duty formation program for service members and veterans.",
  robots: { index: false },
};

export default function AirmanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="airman">
      {children}
    </div>
  );
}
