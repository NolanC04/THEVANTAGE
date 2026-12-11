"use client";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

// Last-resort screen when the root layout itself fails. Reports to Sentry, then offers Retry.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { Sentry.captureException(error); }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#F2EEE3", color: "#1F2A3A", padding: "15vh 24px" }}>
        <p style={{ letterSpacing: ".15em", fontSize: 13 }}>SOMETHING DIDN&apos;T LOAD</p>
        <h1 style={{ fontSize: 32, margin: "16px 0" }}>The Vantage couldn&apos;t open this page.</h1>
        <p>Nothing is lost. Try again in a moment.</p>
        <button onClick={reset} style={{ marginTop: 24, padding: "12px 20px", background: "#1F2A3A", color: "#F2EEE3", border: 0, cursor: "pointer" }}>Retry</button>
      </body>
    </html>
  );
}
