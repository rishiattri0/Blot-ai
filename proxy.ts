import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/constants";
import { isSessionTokenActive } from "./lib/db/session-check";

const PROTECTED = ["/chat", "/dashboard"];

function loginRedirect(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

/**
 * Authentication is decided by the session row in Postgres, not by whether a
 * cookie exists. A stale, revoked or deleted session is sent back to sign-in
 * and its cookie is cleared.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return loginRedirect(request);

  const active = await isSessionTokenActive(token);
  if (!active) {
    const response = loginRedirect(request);
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/chat/:path*", "/dashboard/:path*"],
};
