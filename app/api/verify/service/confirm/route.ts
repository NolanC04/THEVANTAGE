import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { env } from "@/lib/env";
import { fail } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const token = new URL(req.url).searchParams.get("token") ?? "";
    const hit = token ? await store().update("service_submissions", { token }, { email_confirmed_at: new Date().toISOString() }) : [];
    return NextResponse.redirect(`${env.siteUrl}/military?${hit.length ? "confirmed=1" : "invalid=1"}`);
  } catch (e) {
    return fail(e);
  }
}
