import "server-only";
import { randomBytes } from "crypto";
import { store } from "./store";

export interface Subscriber { id: string; email: string; status: "pending" | "confirmed" | "unsubscribed"; token: string }

/** Records an explicit yes. An earlier unsubscribe is only undone by the person ticking the box again. */
export async function optIn(email: string) {
  const address = email.trim().toLowerCase();
  const has = await store().get<Subscriber>("subscribers", { email: address });
  if (has?.status === "confirmed") return;
  await store().upsert("subscribers", { email: address, status: "confirmed", token: has?.token ?? randomBytes(24).toString("base64url"), confirmed_at: new Date().toISOString() }, "email");
}

const SOURCES = [
  ["subscribers", "email", "Newsletter sign-up"],
  ["members", "email", "Account"],
  ["cohort_applications", "email", "Cohort application"],
  ["one_on_one_applications", "email", "1-on-1 application"],
  ["notify_requests", "email", "Release notice"],
  ["org_inquiries", "work_email", "Organization"],
] as const;

export interface Contact { email: string; sources: string[]; status: "subscribed" | "not asked" | "pending" | "unsubscribed" }

/** Every address anyone has left, with where it came from and whether it may be mailed. */
export async function contacts(): Promise<Contact[]> {
  const out = new Map<string, Contact>();
  for (const [table, column, label] of SOURCES) {
    for (const row of await store().list<Record<string, string>>(table)) {
      const email = row[column]?.trim().toLowerCase();
      if (!email) continue;
      const c = out.get(email) ?? { email, sources: [], status: "not asked" as const };
      if (!c.sources.includes(label)) c.sources.push(label);
      if (table === "subscribers") c.status = row.status === "confirmed" ? "subscribed" : (row.status as "pending" | "unsubscribed");
      out.set(email, c);
    }
  }
  const emails = new Map((await store().list<{ id: string; email: string }>("members")).map((m) => [m.id, m.email.toLowerCase()]));
  for (const p of await store().list<{ member_id: string }>("preorders")) {
    const c = out.get(emails.get(p.member_id) ?? "");
    if (c && !c.sources.includes("Preorder")) c.sources.push("Preorder");
  }
  return [...out.values()].sort((a, b) => a.email.localeCompare(b.email));
}
