import { store } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ok, bad, fail, isEmail } from "@/lib/api";

const OFFERS = ["library", "cohort", "cohort_founding"] as const;

/** "Notify me" while checkout is closed: kept in notify_requests when that table exists, and always emailed to Nolan. */
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const email = String(b.email ?? "").trim().toLowerCase();
    const offer = String(b.offer ?? "");
    if (!isEmail(email)) return bad("That email doesn't look complete.");
    if (!(OFFERS as readonly string[]).includes(offer)) return bad("Unknown offer.");
    let stored = false;
    try {
      await store().upsert("notify_requests", { email, offer }, "email,offer");
      stored = true;
    } catch {
      // Table not migrated yet: the email to Nolan below still records the request.
    }
    if (env.inquiryTo) await sendEmail(env.inquiryTo, `Notify request: ${offer}`, `${email} wants to hear when ${offer.replace("_", " ")} opens.${stored ? "" : "\n\n(Not stored: notify_requests table is missing.)"}`);
    else if (!stored) return bad("This can't be saved right now. Try again shortly.", 503);
    return ok();
  } catch (e) {
    return fail(e);
  }
}
