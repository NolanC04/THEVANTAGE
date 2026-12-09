import { signedIn, HttpError } from "@/lib/airman/guard";
import { isAdmin, audit } from "@/lib/airman/auth";
import { geneAsk } from "@/lib/airman/gene";
import { segmentSnapshot } from "@/lib/airman/snapshot";
import { ok, fail, str } from "@/lib/airman/api";

export async function POST(req: Request) {
  try {
    const p = await signedIn();
    if (!isAdmin(p)) throw new HttpError(403, "Admins only.");
    const b = await req.json();
    const question = str(b.question, 600);
    if (!question) throw new HttpError(400, "Ask a question.");
    const answer = await geneAsk(question, await segmentSnapshot());
    await audit(p, "gene.admin_asked", "snapshot", { chars: question.length });
    return ok({ answer, message: answer });
  } catch (e) {
    return fail(e);
  }
}
