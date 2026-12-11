import { randomInt } from "crypto";
import { signedIn, HttpError } from "@/lib/airman/guard";
import { isAdmin, audit, type Profile, type Role } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { env } from "@/lib/airman/env";
import { propose } from "@/lib/airman/imports";
import { addToCohort } from "@/lib/airman/cohorts";
import { ok, fail, str } from "@/lib/airman/api";
import { PASSPHRASE, PASSPHRASE_ROLES, normalizePassphrase, parseLineups, type PassphraseRole } from "@/lib/airman/cohort-rules";

const ROLES: Role[] = ["learner", "assistant", "comparison", "facilitator", "rater"];
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = (prefix: string) => `${prefix}-${Array.from({ length: 4 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("")}`;

/** The admin console's one write door. Admin only; every action is audit-logged. */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!isAdmin(p)) throw new HttpError(403, "Admins only.");
    const b = await req.json();
    const db = store();
    const id = str(b.id, 64);
    const person = async () => {
      const t = await db.get<Profile>("profiles", { id: str(b.profile_id ?? b.id, 64) });
      if (!t) throw new HttpError(404, "Person not found.");
      return t;
    };
    const cohort = async (key = "class_id") => {
      const c = await db.get<{ id: string; name: string }>("classes", { id: str(b[key], 64) });
      if (!c) throw new HttpError(404, "Cohort not found.");
      return c;
    };
    const passphrase = async (raw: unknown) => {
      const code = normalizePassphrase(raw);
      if (!PASSPHRASE.test(code)) throw new HttpError(400, "Passphrases use 4 to 12 letters, numbers or dashes, e.g. FROST-A.");
      if (await db.get("invites", { code })) throw new HttpError(409, `${code} is already in use (or was used before). Pick another.`);
      return code;
    };

    switch (b.action) {
      case "person.invite": {
        // Adding personnel: a one-role code, optionally tied to a cohort. Nolan sends it himself.
        const role = String(b.role) as Role;
        if (!ROLES.includes(role)) throw new HttpError(400, "Choose a role.");
        const class_id = str(b.class_id, 64) || null;
        let code = newCode(role === "facilitator" ? "FAC" : role === "rater" ? "RTR" : "JOIN");
        while (await db.get("invites", { code })) code = newCode("JOIN");
        await db.insert("invites", { code, role, unit: str(b.unit, 80) || null, flight: str(b.flight, 80) || null, class_id, created_by: p.id, active: true });
        await audit(p, "person.invited", code, { role, class_id });
        return ok({ code, message: `Code ${code} created. Anyone who signs up with it joins as ${role}. Retire it on the People page once they're in.` });
      }
      case "person.remove": {
        const t = await person();
        if (t.email === env.adminEmail) throw new HttpError(403, "Your own account can't be removed.");
        await db.update("profiles", { id: t.id }, { removed_at: new Date().toISOString() });
        for (const m of await db.list<{ id: string }>("class_members", { user_id: t.id })) await db.remove("class_members", { id: m.id });
        await audit(p, "person.removed", t.id, { role: t.role });
        return ok();
      }
      case "person.restore": {
        const t = await person();
        await db.update("profiles", { id: t.id }, { removed_at: null });
        await audit(p, "person.restored", t.id);
        return ok();
      }
      case "cohort.member.add": {
        const t = await person();
        const class_id = str(b.class_id, 64);
        if (!(await db.get("classes", { id: class_id }))) throw new HttpError(404, "Cohort not found.");
        if (t.role === "comparison") {
          if (!(await db.get("class_members", { class_id, user_id: t.id }))) await db.insert("class_members", { class_id, user_id: t.id, role: "comparison" });
        } else await addToCohort(t.id, class_id);
        await audit(p, "cohort.member_added", class_id, { member: t.anon_id });
        return ok();
      }
      case "cohort.member.remove": {
        await db.remove("class_members", { id });
        await audit(p, "cohort.member_removed", id);
        return ok();
      }
      case "cohort.facilitator": {
        const class_id = str(b.class_id, 64);
        const fid = str(b.profile_id, 64) || null;
        if (fid) {
          const f = await db.get<Profile>("profiles", { id: fid });
          if (!f || (f.role !== "facilitator" && f.role !== "admin")) throw new HttpError(400, "Only a facilitator or admin can lead a cohort. Change their role in People first.");
        }
        await db.update("classes", { id: class_id }, { facilitator_id: fid });
        await audit(p, "cohort.facilitator_assigned", class_id, { facilitator: fid });
        return ok();
      }
      case "cohort.lineups": {
        const class_id = (await cohort()).id;
        const lineups = parseLineups(b.lineups);
        await db.update("classes", { id: class_id }, { lineups });
        await audit(p, "cohort.material_set", class_id, { lineups });
        return ok({ lineups });
      }
      case "cohort.create": {
        // One step: cohort, its passphrase, and optionally its lead and material set.
        const name = str(b.name, 80).trim();
        if (!name) throw new HttpError(400, "Name the cohort.");
        const code = await passphrase(b.code);
        const fid = str(b.facilitator_id, 64) || null;
        if (fid) {
          const f = await db.get<Profile>("profiles", { id: fid });
          if (!f || (f.role !== "facilitator" && f.role !== "admin")) throw new HttpError(400, "Only a facilitator or admin can lead a cohort.");
        }
        const lineups = parseLineups(b.lineups);
        const c = await db.insert<{ id: string }>("classes", { name, ...(fid ? { facilitator_id: fid } : {}), ...(lineups.length ? { lineups } : {}) });
        await db.insert("invites", { code, role: "learner", unit: null, flight: null, class_id: c.id, created_by: p.id, active: true });
        await audit(p, "cohort.created", c.id, { code, facilitator: fid, lineups });
        return ok({ id: c.id, code, message: `${name} created. Members join with ${code}.` });
      }
      case "cohort.rename": {
        const c = await cohort();
        const name = str(b.name, 80).trim();
        if (!name) throw new HttpError(400, "Give it a name.");
        await db.update("classes", { id: c.id }, { name });
        await audit(p, "cohort.renamed", c.id, { from: c.name, to: name });
        return ok();
      }
      case "cohort.code.add": {
        // A passphrase of your choosing, or a generated one if left blank. Valid until retired.
        const c = await cohort();
        const role = (String(b.role || "learner")) as PassphraseRole;
        if (!PASSPHRASE_ROLES.includes(role)) throw new HttpError(400, "Choose learner, assistant, comparison or facilitator.");
        let code: string;
        if (str(b.code, 20).trim()) code = await passphrase(b.code);
        else {
          code = newCode(role === "facilitator" ? "FAC" : "JOIN");
          while (await db.get("invites", { code })) code = newCode("JOIN");
        }
        await db.insert("invites", { code, role, unit: null, flight: null, class_id: c.id, created_by: p.id, active: true });
        await audit(p, "cohort.code_added", c.id, { code, role });
        return ok({ code, message: `${code} now joins ${c.name} as ${role}. It stays valid until you retire it.` });
      }
      case "cohort.code.retire": {
        const inv = await db.get<{ id: string; code: string; class_id: string | null }>("invites", { id });
        if (!inv) throw new HttpError(404, "Passphrase not found.");
        await db.update("invites", { id }, { active: false });
        await audit(p, "cohort.code_retired", inv.class_id ?? id, { code: inv.code });
        return ok();
      }
      case "cohort.close": {
        // Closing stops new joins (every passphrase retired). Members, sessions and entries stay: pilot data is research data.
        const c = await cohort();
        const live = await db.list<{ id: string }>("invites", { class_id: c.id, active: true });
        for (const i of live) await db.update("invites", { id: i.id }, { active: false });
        await audit(p, "cohort.closed", c.id, { retired: live.length });
        return ok({ message: `${c.name} closed to new members: ${live.length} passphrase${live.length === 1 ? "" : "s"} retired. Add a passphrase to reopen it.` });
      }
      case "cohort.member.move": {
        const m = await db.get<{ id: string; user_id: string; class_id: string }>("class_members", { id });
        if (!m) throw new HttpError(404, "Membership not found.");
        const to = await cohort("to_class_id");
        if (to.id === m.class_id) throw new HttpError(400, "They're already in that cohort.");
        const t = await db.get<Profile>("profiles", { id: m.user_id });
        if (t?.role === "comparison") {
          if (!(await db.get("class_members", { class_id: to.id, user_id: m.user_id }))) await db.insert("class_members", { class_id: to.id, user_id: m.user_id, role: "comparison" });
        } else await addToCohort(m.user_id, to.id);
        await db.remove("class_members", { id: m.id });
        await audit(p, "cohort.member_moved", to.id, { from: m.class_id, member: t?.anon_id });
        return ok();
      }
      case "application.decide": {
        const status = String(b.status);
        if (status !== "accepted" && status !== "declined") throw new HttpError(400, "Pick accepted or declined.");
        const app = await db.get<{ id: string; name: string }>("applications", { id });
        if (!app) throw new HttpError(404, "Application not found.");
        await db.update("applications", { id }, { status, decided_by: p.id, decided_at: new Date().toISOString() });
        await audit(p, `application.${status}`, id);
        const class_id = str(b.class_id, 64);
        if (status === "accepted" && class_id) {
          // Accepted into a cohort: a one-person learner code for that cohort. Nolan sends it; nothing is emailed from here.
          let code = newCode("JOIN");
          while (await db.get("invites", { code })) code = newCode("JOIN");
          await db.insert("invites", { code, role: "learner", unit: null, flight: null, class_id, created_by: p.id, active: true });
          await audit(p, "person.invited", code, { role: "learner", class_id, application: id });
          return ok({ code, message: `${app.name} accepted. Send them code ${code}; it places them in the cohort when they sign up. Retire it once they're in.` });
        }
        return ok({ message: `${app.name} ${status}.` });
      }
      case "material.edit": {
        // Editing material never writes canon directly: it becomes a proposal with a diff in the same review queue.
        const n = Number(b.n);
        const field = str(b.field, 40);
        if (!Number.isInteger(n) || n < 1 || n > 24) throw new HttpError(400, "Choose a module.");
        if (field === "closing_draft") throw new HttpError(400, "Closing Laws are written in their own box, by you.");
        let value: unknown = String(b.value ?? "");
        try { value = JSON.parse(String(b.value)); } catch { /* plain text */ }
        const made = await propose(`Admin edit · ${field}`, [{ n, content: { [field]: value } }], p.id);
        if (!made) throw new HttpError(400, `That didn't change ${field}. Either it's the same as now or it isn't an editable field.`);
        await audit(p, "material.edit_proposed", `M${n}`, { field });
        return ok({ message: "Proposal made. Approve it on the Material tab." });
      }
      default:
        throw new HttpError(400, "Unknown action.");
    }
  } catch (e) {
    // Loud and specific until the draft migration is applied.
    if (/removed_at|facilitator_id|lineups/.test((e as Error).message ?? ""))
      return fail(new HttpError(503, "This needs database migration 20261209000000 (remove, facilitator, material set). Nothing was changed."));
    return fail(e);
  }
}
