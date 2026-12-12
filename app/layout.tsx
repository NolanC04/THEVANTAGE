import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { env } from "@/lib/env";
import { SignInCatcher } from "@/components/auth/FinishSignIn";
import { Analytics } from "@/components/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "The Vantage by Langford", template: "%s · The Vantage" },
  description: "The education you can't outsource. Timeless principles, practical skills and a coach's approach to lifelong education.",
  openGraph: { siteName: "The Vantage", type: "website", images: ["/images/paintings/ridge-first-light.jpg"] },
};
export const viewport: Viewport = { themeColor: "#F2EEE3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <SignInCatcher />
        <Analytics />
        {children}
      </body>
    </html>
  );
}
