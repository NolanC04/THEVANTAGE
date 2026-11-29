import { readFile } from "node:fs/promises";
import path from "node:path";
import { currentMember } from "@/lib/auth";
import { bad, fail } from "@/lib/api";
import { workbookBySlug } from "@/lib/workbooks/registry";

// The fillable PDF. Free, but behind sign-in: the email that opens it is the opt-in.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const w = workbookBySlug((await params).slug);
    if (!w?.pdf) return bad("That workbook has no PDF yet.", 404);
    if (!(await currentMember())) return bad("Sign in with your email to download the workbook.", 401);
    const file = await readFile(path.join(process.cwd(), "content", "workbooks", w.pdf));
    return new Response(new Uint8Array(file), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${w.pdf}"`,
        "cache-control": "private, no-store",
      },
    });
  } catch (e) {
    return fail(e);
  }
}
