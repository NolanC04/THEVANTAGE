import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { env } from "@/lib/env";
import { SignInCatcher } from "@/components/auth/FinishSignIn";
import { Analytics } from "@/components/Analytics";
import { PrivacyNotice } from "@/components/PrivacyNotice";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "The Vantage by Langford", template: "%s · The Vantage" },
  description: "Programs for people in transition who intend to build.",
  openGraph: { siteName: "The Vantage", type: "website", images: ["/brand/vantage-og.png"] },
};
export const viewport: Viewport = { themeColor: "#F2EEE3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <SignInCatcher />
        <Analytics />
        <PrivacyNotice />
        {children}
      </body>
    </html>
  );
}
