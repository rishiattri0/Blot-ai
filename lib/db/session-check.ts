import { neon } from "@neondatabase/serverless";

/**
 * Session validation for the request proxy.
 *
 * The cookie is only an opaque bearer token; this query is the authority.
 * A revoked, expired or deleted session is rejected even if the cookie is
 * still present in the browser.
 *
 * Kept separate from lib/db/auth.ts so the proxy bundle does not pull in
 * bcrypt or crypto. If no database is configured in development, fall back to
 * the in-memory auth path (cookie presence); production fails closed.
 */
const globalStore = globalThis as typeof globalThis & {
  __blotProxySql?: ReturnType<typeof neon>;
};

function client(): ReturnType<typeof neon> | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  globalStore.__blotProxySql ??= neon(connectionString);
  return globalStore.__blotProxySql;
}

export async function isSessionTokenActive(token: string): Promise<boolean> {
  const sql = client();
  if (!sql) return process.env.NODE_ENV !== "production";

  try {
    const rows = (await sql`
      SELECT 1 AS ok
      FROM public.zenly_sessions
      WHERE session_token = ${token} AND expires_at > now()
      LIMIT 1
    `) as unknown as Array<{ ok: number }>;
    return rows.length > 0;
  } catch {
    // Fail closed: a database problem must not grant access.
    return false;
  }
}
