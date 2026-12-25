import { randomBytes } from "crypto";
import { currentMember } from "@/lib/auth";
import { store } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ok, bad, fail, str, isEmail } from "@/lib/api";

/** Service verification: government email plus the last four of the DoD ID. Full ID numbers are refused. */
export async function POST(req: Request) {
  try {
    const m = await currentMember();
    if (!m) return bad("Sign in first.", 401);
    const b = await req.json();
    const full_name = str(b.full_name, 120);
    const service = b.service === "Veteran" ? "veteran" : "service_member";
    const gov = str(b.gov_email, 160).toLowerCase();
    const dod_last4 = str(b.dod_last4, 20);
    if (!full_name) return bad("Your name is needed.");
    if (!/^\d{4}$/.test(dod_last4)) return bad("Enter only the last 4 digits of your DoD ID.");
    if (service === "service_member" && !(isEmail(gov) && /\.(mil|gov)$/.test(gov))) return bad("Use your .mil or .gov email.");
    if (gov && !(isEmail(gov) && /\.(mil|gov)$/.test(gov))) return bad("A government email ends in .mil or .gov. Veterans can leave it blank.");
    const token = randomBytes(24).toString("base64url");
    await store().upsert("service_submissions", { member_id: m.id, full_name, service, gov_email: gov || null, dod_last4, token, email_confirmed_at: null, status: "pending" }, "member_id");
    if (gov) await sendEmail(gov, "Confirm your service email for The Vantage", `Open this link to confirm your address:\n\n${env.siteUrl}/api/verify/service/confirm?token=${token}\n\nIf you didn't ask for this, ignore it.`);
    return ok();
  } catch (e) {
    return fail(e);
  }
}
