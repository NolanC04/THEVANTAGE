import { moduleAccess, HttpError } from "@/lib/airman/guard";
import { store } from "@/lib/airman/store";
import { ok, fail, str } from "@/lib/airman/api";

/** First call and dilemmas 2-5: pick one option and write one line of why. Locked once sent (Operating Model v1.0). */
export async function POST(req: Request, { params }: { params: Promise<{ n: string }> }) {
  try {
    const { m, e } = await moduleAccess((await params).n);
    if (e.sealed_at) throw new HttpError(409, "This module is sealed.");
    const b = await req.json();
    const i = Number(b.i), choice = Number(b.choice);
    const d = m.content.dilemmas?.[i];
    if (!d) throw new HttpError(404, "Dilemma not found.");
    if (!Number.isInteger(choice) || choice < 0 || choice >= d.options.length) throw new HttpError(400, "Pick one option.");
    const why = str(b.why, 600);
    if (!why) throw new HttpError(400, "Write one line of why. One honest sentence is enough.");
    const done = e.dilemmas ?? [];
    if (done.some((x) => x.i === i)) throw new HttpError(409, "Already locked.");
    if (i > 0 && !done.some((x) => x.i === 0)) throw new HttpError(403, "Make the first call first.");
    const next = [...done, { i, choice, why, at: new Date().toISOString() }];
    await store().update("module_entries", { id: e.id }, { dilemmas: next });
    return ok({ dilemmas: next, tension: d.tension });
  } catch (e) {
    return fail(e);
  }
}
