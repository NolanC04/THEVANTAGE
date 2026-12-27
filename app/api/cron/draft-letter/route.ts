import { timingSafeEqual } from "crypto";
import { env } from "@/lib/env";
import { ok, bad, fail } from "@/lib/api";
import { draftLetter } from "@/lib/letter/pipeline";
import { weekKey } from "@/lib/letter/seeds";
import { sendEmail, emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Weekly run (vercel.json). Drafts only: it never publishes or emails subscribers. */
export async function GET(req: Request) {
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${env.cronSecret}`);
  if (!env.cronSecret || got.length !== want.length || !timingSafeEqual(got, want)) return bad("Not allowed.", 401);
  const tell = async (subject: string, text: string) => {
    if (env.adminEmail && emailConfigured()) await sendEmail(env.adminEmail, subject, text).catch((e) => console.error(e));
  };
  try {
    const d = await draftLetter({ week: weekKey(new Date()) });
    await tell(`Draft ready: ${d.title}`, `This week's letter is waiting.\n${env.siteUrl}/admin/newsletter`);
    return ok({ ok: true, id: d.id });
  } catch (e) {
    await tell("This week's letter did not draft", `${(e as Error).message}\n${env.siteUrl}/admin/newsletter`);
    return fail(e);
  }
}
