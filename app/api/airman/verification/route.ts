import { signedIn, HttpError } from "@/lib/airman/guard";
import { canFacilitate, isAdmin, audit } from "@/lib/airman/auth";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";
import { SUPERVISOR_WAVES, newToken, sha256, waveSchedule, type SupervisorWave } from "@/lib/airman/verification";

type App = { id: string; name: string; status: string; supervisor_consent_at: string | null };

/**
 * Verification Engine actions.
 * lock_prereg (admin): appends a new locked version of the analysis plan. Locked versions are never edited.
 * make_link (facilitator): one supervisor rating link per accepted, consenting applicant per wave. The raw link is shown once.
 */
export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!canFacilitate(p)) throw new HttpError(403, "Facilitators only.");
    const b = await req.json();
    const db = store();

    if (b.action === "lock_prereg") {
      if (!isAdmin(p)) throw new HttpError(403, "Only Nolan (admin) locks the analysis plan.");
      const body = str(b.body, 20000);
      if (body.length < 200) throw new HttpError(400, "Write the full plan: hypotheses, measures, waves, comparison group and analysis. At least a few paragraphs.");
      if (b.confirm !== true && b.confirm !== "on") throw new HttpError(400, "Tick the box: a locked version can't be edited, only replaced by a newer version.");
      const prior = await db.list<{ version: number }>("preregistrations");
      const version = prior.reduce((m, r) => Math.max(m, r.version), 0) + 1;
      const hash = sha256(body);
      await db.insert("preregistrations", { version, body, sha256: hash, locked_by: p.id, locked_at: new Date().toISOString() });
      await audit(p, "prereg.locked", `preregistrations:v${version}`, { sha256: hash });
      return ok({ message: `Version ${version} locked. SHA-256 ${hash.slice(0, 16)}…` });
    }

    if (b.action === "make_link") {
      const wave = String(b.wave) as SupervisorWave;
      if (!SUPERVISOR_WAVES.some(([w]) => w === wave)) throw new HttpError(400, "Pick a supervisor wave.");
      const app = await db.get<App>("applications", { id: str(b.application_id, 64) });
      if (!app) throw new HttpError(404, "Application not found.");
      if (app.status !== "accepted") throw new HttpError(400, "Only accepted core-seat applicants get supervisor links.");
      if (!app.supervisor_consent_at) throw new HttpError(400, "No supervisor consent on file for this applicant.");
      if (await db.get("supervisor_links", { application_id: app.id, wave })) throw new HttpError(409, `A ${wave} link already exists for ${app.name}. Links are made once per wave.`);
      const w = waveSchedule().find((x) => x.wave === wave)!;
      const { raw, hash } = newToken();
      const expires = new Date(`${w.closes}T23:59:59Z`).getTime() + 7 * 86_400_000;
      await db.insert("supervisor_links", { application_id: app.id, wave, token_hash: hash, created_by: p.id, expires_at: new Date(expires).toISOString() });
      await audit(p, "supervisor_link.made", `applications:${app.id}`, { wave });
      const url = `${new URL(req.url).origin}/airman/supervisor/${raw}`;
      return ok({ message: `Copy this now; it is shown once. ${url}` });
    }

    throw new HttpError(400, "Unknown action.");
  } catch (e) {
    return fail(e);
  }
}
