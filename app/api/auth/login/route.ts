import { NextResponse } from "next/server";
import {
  DUMMY_PASSWORD_HASH,
  authStoreReady,
  createSession,
  findUserByEmail,
  verifyPassword,
} from "@/lib/db/auth";
import { setSessionCookie } from "@/lib/auth-session";
import { loginSchema } from "@/lib/validation";
import { AUTH_RATE_LIMITS } from "@/lib/constants";
import { clientKey, rateLimit, sweepRateLimits } from "@/lib/rate-limit";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GENERIC = "That email and password don't match.";

export async function POST(request: Request) {
  sweepRateLimits();

  const limited = rateLimit(
    `login:${clientKey(request)}`,
    AUTH_RATE_LIMITS.login.limit,
    AUTH_RATE_LIMITS.login.windowMs
  );
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a few minutes, then try again." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
    );
  }

  if (!authStoreReady()) {
    return NextResponse.json(
      { error: "Sign-in is not configured on this deployment." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: GENERIC }, { status: 401 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    // Deliberately identical to a bad password: no account probing.
    return NextResponse.json({ error: GENERIC }, { status: 401 });
  }

  try {
    const user = await findUserByEmail(parsed.data.email);
    const ok = await verifyPassword(
      parsed.data.password,
      user?.password_hash ?? DUMMY_PASSWORD_HASH
    );

    if (!user || !ok) {
      return NextResponse.json({ error: GENERIC }, { status: 401 });
    }

    const session = await createSession(user.id);
    if (!session) {
      return NextResponse.json({ error: "Could not start a session." }, { status: 500 });
    }

    await setSessionCookie(session.session_token);
    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    logServerError("login", error);
    return NextResponse.json({ error: "Sign-in is unavailable right now." }, { status: 500 });
  }
}
