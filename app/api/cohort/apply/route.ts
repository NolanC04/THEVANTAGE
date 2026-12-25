import { randomBytes } from "crypto";
import { store } from "@/lib/store";
import { currentCohort } from "@/lib/content";
import { sendEmail, emailConfigured } from "@/lib/email";
import { env } from "@/lib/env";
import { ok, bad, fail, isEmail, str } from "@/lib/api";
import { SERVICE, missingServiceColumn } from "@/lib/service";

const WHERE = ["Separating from the military within a year", "Veteran", "Civilian, building something", "Between chapters"];

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const full_name = str(b.full_name, 200), where_now = str(b.where_now, 100), intends_to_build = str(b.intends_to_build, 4000);
    if (!full_name) return bad("Full name is needed.");
    if (!isEmail(b.email)) return bad("That email doesn't look complete.");
    if (!WHERE.includes(where_now)) return bad("Choose where you are now.");
    if (!intends_to_build) return bad("Tell us what you intend to build.");
    const service = SERVICE.find(([k, l]) => b.service === k || b.service === l)?.[0];
    if (!service) return bad("Choose your service status: active duty, Guard or Reserve, or civilian.");
    const cohort = await currentCohort();
    const row = { cohort_id: cohort?.id ?? null, full_name, email: b.email.trim().toLowerCase(), where_now, intends_to_build };
    try {
      await store().insert("cohort_applications", { ...row, service });
    } catch (e) {
      if (!missingServiceColumn(e)) throw e;
      await store().insert("cohort_applications", { ...row, intends_to_build: `[${SERVICE.find(([k]) => k === service)![1]}] ${intends_to_build}` });
    }
    // The newsletter is a separate yes, confirmed from the inbox so no one can sign up someone else.
    if (b.news === "Yes" && emailConfigured() && !(await store().get("subscribers", { email: row.email }))) {
      const token = randomBytes(24).toString("base64url");
      await store().insert("subscribers", { email: row.email, status: "pending", token });
      await sendEmail(row.email, "Confirm your subscription to The Vantage", `Confirm you want The Vantage newsletter:\n\n${env.siteUrl}/api/subscribe/confirm?token=${token}`).catch(() => {});
    }
    // Routes to Nolan only. No auto-reply or sales sequence to the applicant.
    if (emailConfigured() && env.inquiryTo) await sendEmail(env.inquiryTo, "New cohort application", `A new cohort application is waiting in the admin queue.\n\n${env.siteUrl}/admin`);
    return ok();
  } catch (e) {
    return fail(e);
  }
}
