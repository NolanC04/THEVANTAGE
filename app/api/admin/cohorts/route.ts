import { randomUUID } from "crypto";
import { currentMember, isAdmin } from "@/lib/auth";
import { store } from "@/lib/store";
import { ok, bad, fail, str } from "@/lib/api";
import { ymd } from "@/lib/cohort-calendar";

/** Civilian cohort dates for the public calendar. Admin only. */
export async function POST(req: Request) {
  try {
    if (!isAdmin(await currentMember())) return bad("Only Nolan can change cohort dates.", 403);
    const b = await req.json();
    const db = store();
    if (b.action === "delete") {
      await db.remove("cohorts", { id: str(b.id, 64) });
      return ok();
    }
    const name = str(b.name, 80);
    const starts_on = str(b.starts_on, 10);
    const info = str(b.info_session_on, 10);
    const seats = Number(str(b.seats, 4) || 20);
    if (!name) return bad("Name the cohort.");
    if (!ymd.test(starts_on) || Number.isNaN(Date.parse(starts_on))) return bad("Start date as YYYY-MM-DD, e.g. 2027-06-07.");
    if (info && (!ymd.test(info) || Number.isNaN(Date.parse(info)))) return bad("Info session date as YYYY-MM-DD, or leave it blank.");
    if (!Number.isInteger(seats) || seats < 1 || seats > 200) return bad("Seats: a whole number from 1 to 200.");
    await db.insert("cohorts", { id: randomUUID(), name, starts_on, info_session_on: info || null, seats, open: b.open !== "No" });
    return ok();
  } catch (e) {
    return fail(e);
  }
}
