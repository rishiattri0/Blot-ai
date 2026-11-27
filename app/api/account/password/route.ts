import { NextResponse } from "next/server";
import {
  createSession,
  deleteSessionsForUser,
  findUserByEmail,
  updateUserPassword,
  verifyPassword,
} from "@/lib/db/auth";
import { getSession, setSessionCookie } from "@/lib/auth-session";
import { passwordChangeSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const limited = rateLimit(`password:${user.id}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read that request." }, { status: 400 });
  }

  const parsed = passwordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the new password." },
      { status: 400 }
    );
  }

  try {
    const account = await findUserByEmail(user.email);
    if (!account) return NextResponse.json({ error: "Account not found." }, { status: 404 });

    const matches = await verifyPassword(parsed.data.currentPassword, account.password_hash);
    if (!matches) {
      return NextResponse.json({ error: "Current password doesn't match." }, { status: 400 });
    }

    const updated = await updateUserPassword(user.id, parsed.data.newPassword);
    if (!updated) return NextResponse.json({ error: "Could not save that." }, { status: 500 });

    // Rotating the password ends every other session, then re-issues this one.
    await deleteSessionsForUser(user.id);
    const session = await createSession(user.id);
    if (session) await setSessionCookie(session.session_token);

    return NextResponse.json({ ok: true });
  } catch (error) {
    logServerError("account-password", error);
    return NextResponse.json({ error: "Could not save that." }, { status: 500 });
  }
}
