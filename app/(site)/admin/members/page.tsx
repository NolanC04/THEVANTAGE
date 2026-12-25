import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { store } from "@/lib/store";
import type { Member } from "@/lib/types";
import { AdminNav } from "@/components/AdminNav";
import { PostButton } from "@/components/PostButton";

export const metadata: Metadata = { title: "Members", robots: { index: false } };
export const dynamic = "force-dynamic";

type Sub = { member_id: string; full_name: string; service: string; gov_email: string | null; dod_last4: string; email_confirmed_at: string | null; status: string };
type Intake = { member_id: string; age?: number | string | null; city?: string | null; state?: string | null };

export default async function Members() {
  await requireAdmin("/admin/members");
  const db = store();
  const [members, profiles, subs, consents] = await Promise.all([
    db.list<Member>("members", undefined, { column: "created_at", ascending: false }),
    db.list<Intake>("intake"),
    db.list<Sub>("service_submissions"),
    db.list<{ member_id: string; version: string; accepted_at: string }>("privacy_consents"),
  ]);
  const pending = subs.filter((s) => s.status === "pending");
  const emailOf = (id: string) => members.find((m) => m.id === id)?.email ?? id;
  return (
    <section className="wrap pt-14 md:pt-20 pb-[var(--section)]">
      <AdminNav />
      <h1 className="h2">Members</h1>
      <h2 className="h2-sm mt-12">Service submissions · {pending.length} waiting</h2>
      <ul className="list-none p-0 mt-6">
        {pending.length === 0 && <li className="body">Nothing to review.</li>}
        {pending.map((s) => (
          <li key={s.member_id} className="rule-top py-5">
            <p className="m-0">{s.full_name} · {s.service === "veteran" ? "Veteran" : "Serving"} · ID ends {s.dod_last4}</p>
            <p className="body m-0 text-[15px]">Account {emailOf(s.member_id)} · {s.gov_email ? `${s.gov_email} (${s.email_confirmed_at ? "confirmed" : "NOT confirmed"})` : "no government email"}</p>
            <div className="flex gap-3 mt-3">
              {(s.email_confirmed_at || !s.gov_email) && <PostButton endpoint="/api/admin/members" body={{ action: "approve", member_id: s.member_id }} label="Approve" />}
              <PostButton endpoint="/api/admin/members" body={{ action: "decline", member_id: s.member_id }} label="Decline" variant="line" />
            </div>
          </li>
        ))}
      </ul>
      <h2 className="h2-sm mt-16">Accounts and learner profiles · {members.length}</h2>
      <ul className="list-none p-0 mt-6">
        {members.map((m) => {
          const p = profiles.find((x) => x.member_id === m.id);
          const c = consents.find((x) => x.member_id === m.id);
          return (
            <li key={m.id} className="rule-top py-5">
              <p className="m-0 break-all">{m.email}</p>
              <p className="body m-0 text-[15px]">
                Joined {new Date(m.created_at).toLocaleDateString()} · {m.tier === "cohort" ? "Launchpad Cohort seat" : "no seat"} · {m.verification_type ? `verified ${m.verification_type.replace("_", " ")}` : "not verified"}
                <br />Profile: {p ? [p.age && `age ${p.age}`, p.city, p.state].filter(Boolean).join(", ") || "saved" : "not done"} · Privacy: {c ? `accepted ${new Date(c.accepted_at).toLocaleDateString()}` : "not recorded"}
              </p>
              <div className="mt-3"><PostButton endpoint="/api/admin/members" body={{ action: "seat", member_id: m.id, seat: m.tier !== "cohort" }} label={m.tier === "cohort" ? "Remove seat" : "Give a cohort seat"} variant="line" /></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
