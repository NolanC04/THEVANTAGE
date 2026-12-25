import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const hit = token ? await store().update("subscribers", { token }, { status: "unsubscribed" }) : [];
  return NextResponse.redirect(`${env.siteUrl}/newsletter?${hit.length ? "unsubscribed=1" : "invalid=1"}`);
}
