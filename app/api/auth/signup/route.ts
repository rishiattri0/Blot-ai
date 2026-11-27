import { NextResponse } from "next/server";
import { authStoreReady, createSession, createUser } from "@/lib/db/auth";
import { setSessionCookie } from "@/lib/auth-session";
import { signupSchema } from "@/lib/validation";
import { AUTH_RATE_LIMITS } from "@/lib/constants";
import { clientKey, rateLimit, sweepRateLimits } from "@/lib/rate-limit";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DUPLICATE = "Could not create that account. If you already have one, sign in.";

export async function POST(request: Request) {
  sweepRateLimits();

  const limited = rateLimit(
    `signup:${clientKey(request)}`,
    AUTH_RATE_LIMITS.signup.limit,
    AUTH_RATE_LIMITS.signup.windowMs
  );
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many accounts from here. Try again later." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
    );
  }

  if (!authStoreReady()) {
    return NextResponse.json(
      { error: "Accounts are not configured on this deployment." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read that request." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form and try again." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const name = parsed.data.name?.trim() || "friend";

  try {
    const result = await createUser(email, name, password);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason === "duplicate" ? DUPLICATE : "Accounts are unavailable right now." },
        { status: result.reason === "duplicate" ? 409 : 503 }
      );
    }

    const session = await createSession(result.user.id);
    if (!session) {
      return NextResponse.json({ error: "Could not start a session." }, { status: 500 });
    }

    await setSessionCookie(session.session_token);
    return NextResponse.json({
      user: { id: result.user.id, email: result.user.email, name: result.user.name },
    });
  } catch (error) {
    logServerError("signup", error);
    return NextResponse.json({ error: "Accounts are unavailable right now." }, { status: 500 });
  }
}
