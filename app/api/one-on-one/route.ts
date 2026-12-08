import { store } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { env, ConfigError } from "@/lib/env";
import { ok, bad, fail, isEmail, str } from "@/lib/api";

// Paideia 1-on-1 is by application. It routes to Nolan only; no automatic sales email goes to the applicant.
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const name = str(b.name, 200), where_now = str(b.where_now, 4000), where_headed = str(b.where_headed, 4000), why_now = str(b.why_now, 4000), age_range = str(b.age_range, 40);
    if (!name) return bad("Your name is needed.");
    if (!isEmail(b.email)) return bad("That email doesn't look complete.");
    if (!where_now) return bad("Tell us where you stand now.");
    if (!where_headed) return bad("Tell us where you want to be headed.");
    if (!why_now) return bad("Tell us why now.");
    const row = await store().insert<{ id: string }>("one_on_one_applications", { name, email: b.email.trim().toLowerCase(), age_range: age_range || null, where_now, where_headed, why_now, status: "new" });
    if (!env.inquiryTo) throw new ConfigError("INQUIRY_TO_EMAIL");
    await sendEmail(env.inquiryTo, `1-on-1 application: ${name}`, `${name} (${b.email})${age_range ? `, ${age_range}` : ""}\n\nWhere I stand now:\n${where_now}\n\nWhere I want to be headed:\n${where_headed}\n\nWhy now:\n${why_now}\n\nRef ${row.id}`);
    return ok();
  } catch (e) {
    return fail(e);
  }
}
