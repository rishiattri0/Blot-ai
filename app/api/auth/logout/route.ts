import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/db/auth";
import { clearSessionCookie, getSessionToken } from "@/lib/auth-session";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const token = await getSessionToken();
    if (token) await deleteSession(token);
  } catch (error) {
    logServerError("logout", error);
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
