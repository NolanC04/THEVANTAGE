import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { checkPublic } from "@/lib/rules";
import { ok, bad, fail, str } from "@/lib/api";
import type { Subscriber } from "@/lib/mailing";

export const maxDuration = 60;

/** Sends one letter to confirmed subscribers only, each with its own unsubscribe link. */
export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!isAdmin(m)) return bad("Only Nolan can send.", 403);
    const b = await req.json();
    const subject = str(b.subject, 160), body = str(b.body, 20000);
    if (!subject || !body) return bad("A subject and a message are both needed.");
    if (!env.mailingAddress) return bad("Add MAIL_POSTAL_ADDRESS in Vercel first. A newsletter has to carry a mailing address.");
    const findings = checkPublic({ title: subject, body_md: body }, { aapexAllowed: false, authorOfRecord: "Nolan Langford" });
    if (findings.length) return bad(findings.map((f) => `${f.message} (${f.match})`).join(" "), 422);
    const list = await store().list<Subscriber>("subscribers", { status: "confirmed" });
    if (!list.length) return bad("No one has said yes to email yet.");
    let failed = 0;
    for (const s of list) {
      try {
        await sendEmail(s.email, subject, `${body}\n\n--\nThe Vantage, ${env.mailingAddress}\nUnsubscribe: ${env.siteUrl}/api/subscribe/unsubscribe?token=${s.token}`);
      } catch {
        failed++;
      }
    }
    if (failed) return bad(`${list.length - failed} sent, ${failed} failed. Check Resend before sending again.`, 502);
    return ok({ sent: list.length });
  } catch (e) {
    return fail(e);
  }
}
