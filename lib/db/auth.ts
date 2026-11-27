import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { sql } from "./index";

const SESSION_EXPIRY_DAYS = 7;
const BCRYPT_ROUNDS = 12;

export interface BlotUser {
  id: string;
  email: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export type CreateUserResult =
  | { ok: true; user: BlotUser }
  | { ok: false; reason: "duplicate" | "unavailable" };

export interface UserWithPassword extends BlotUser {
  password_hash: string;
}

interface MemoryUser extends BlotUser {
  password_hash: string;
}
interface MemorySession {
  user_id: string;
  session_token: string;
  expires_at: Date;
}

const devMemoryAllowed = process.env.NODE_ENV !== "production";

/**
 * Local-only credential store used when DATABASE_URL is absent in development.
 * Production never falls back to memory: it refuses to pretend auth works.
 */
const memory: { users: MemoryUser[]; sessions: MemorySession[] } = (() => {
  const bag = globalThis as typeof globalThis & {
    __blotMemoryAuth?: { users: MemoryUser[]; sessions: MemorySession[] };
  };
  bag.__blotMemoryAuth ??= { users: [], sessions: [] };
  return bag.__blotMemoryAuth;
})();

export function authStoreReady(): boolean {
  return Boolean(sql) || devMemoryAllowed;
}

export function authStoreMode(): "database" | "memory" {
  if (sql) return "database";
  return devMemoryAllowed ? "memory" : "database";
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const toPublicUser = (row: BlotUser): BlotUser => ({
  id: row.id,
  email: row.email,
  name: row.name,
  created_at: new Date(row.created_at),
  updated_at: new Date(row.updated_at),
});

export async function createUser(
  email: string,
  name: string,
  password: string
): Promise<CreateUserResult> {
  if (!authStoreReady()) return { ok: false, reason: "unavailable" };

  const normalized = normalizeEmail(email);
  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const existing = await findUserByEmail(normalized);
  if (existing) return { ok: false, reason: "duplicate" };

  if (!sql) {
    const now = new Date();
    const user: MemoryUser = {
      id: randomBytes(16).toString("hex"),
      email: normalized,
      name,
      password_hash,
      created_at: now,
      updated_at: now,
    };
    memory.users.push(user);
    return { ok: true, user: toPublicUser(user) };
  }

  try {
    const rows = (await sql`
      INSERT INTO public.zenly_users (email, name, password_hash)
      VALUES (${normalized}, ${name}, ${password_hash})
      RETURNING id, email, name, created_at, updated_at
    `) as unknown as BlotUser[];
    const row = rows[0];
    if (!row) return { ok: false, reason: "unavailable" };
    return { ok: true, user: toPublicUser(row) };
  } catch (error) {
    if ((error as { code?: string })?.code === "23505") {
      return { ok: false, reason: "duplicate" };
    }
    throw error;
  }
}

export async function findUserByEmail(email: string): Promise<UserWithPassword | null> {
  if (!authStoreReady()) return null;
  const normalized = normalizeEmail(email);

  if (!sql) {
    const found = memory.users.find((user) => user.email === normalized);
    return found ? { ...toPublicUser(found), password_hash: found.password_hash } : null;
  }

  const rows = (await sql`
    SELECT id, email, name, password_hash, created_at, updated_at
    FROM public.zenly_users
    WHERE lower(email) = ${normalized}
    LIMIT 1
  `) as unknown as UserWithPassword[];
  const row = rows[0];
  return row ? { ...toPublicUser(row), password_hash: row.password_hash } : null;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Fixed, valid bcrypt hash used to equalise timing when no account exists. */
export const DUMMY_PASSWORD_HASH =
  "$2b$12$Bz1hmAMYRbZAJ4gCDj.wG.3aVQU473b5Opzrb6MfCVmU.ISNMyxk.";

export async function createSession(
  userId: string
): Promise<{ session_token: string; expires_at: Date } | null> {
  if (!authStoreReady()) return null;
  const session_token = randomBytes(32).toString("hex");
  const expires_at = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  if (!sql) {
    memory.sessions.push({ user_id: userId, session_token, expires_at });
    return { session_token, expires_at };
  }

  await sql`
    INSERT INTO public.zenly_sessions (user_id, session_token, expires_at)
    VALUES (${userId}, ${session_token}, ${expires_at})
  `;
  return { session_token, expires_at };
}

export async function getSessionUser(sessionToken: string): Promise<BlotUser | null> {
  if (!authStoreReady()) return null;

  if (!sql) {
    const session = memory.sessions.find(
      (item) => item.session_token === sessionToken && item.expires_at > new Date()
    );
    if (!session) return null;
    const user = memory.users.find((item) => item.id === session.user_id);
    return user ? toPublicUser(user) : null;
  }

  const rows = (await sql`
    SELECT u.id, u.email, u.name, u.created_at, u.updated_at
    FROM public.zenly_users u
    JOIN public.zenly_sessions s ON s.user_id = u.id
    WHERE s.session_token = ${sessionToken} AND s.expires_at > now()
    LIMIT 1
  `) as unknown as BlotUser[];
  const row = rows[0];
  return row ? toPublicUser(row) : null;
}

export async function deleteSession(sessionToken: string): Promise<void> {
  if (!authStoreReady()) return;
  if (!sql) {
    const index = memory.sessions.findIndex((item) => item.session_token === sessionToken);
    if (index >= 0) memory.sessions.splice(index, 1);
    return;
  }
  await sql`DELETE FROM public.zenly_sessions WHERE session_token = ${sessionToken}`;
}

export async function deleteSessionsForUser(userId: string): Promise<void> {
  if (!authStoreReady()) return;
  if (!sql) {
    for (let index = memory.sessions.length - 1; index >= 0; index -= 1) {
      if (memory.sessions[index].user_id === userId) memory.sessions.splice(index, 1);
    }
    return;
  }
  await sql`DELETE FROM public.zenly_sessions WHERE user_id = ${userId}`;
}

export async function updateUserName(userId: string, name: string): Promise<BlotUser | null> {
  if (!authStoreReady()) return null;

  if (!sql) {
    const user = memory.users.find((item) => item.id === userId);
    if (!user) return null;
    user.name = name;
    user.updated_at = new Date();
    return toPublicUser(user);
  }

  const rows = (await sql`
    UPDATE public.zenly_users
    SET name = ${name}, updated_at = now()
    WHERE id = ${userId}
    RETURNING id, email, name, created_at, updated_at
  `) as unknown as BlotUser[];
  const row = rows[0];
  return row ? toPublicUser(row) : null;
}

export async function updateUserPassword(userId: string, password: string): Promise<boolean> {
  if (!authStoreReady()) return false;
  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  if (!sql) {
    const user = memory.users.find((item) => item.id === userId);
    if (!user) return false;
    user.password_hash = password_hash;
    user.updated_at = new Date();
    return true;
  }

  const rows = (await sql`
    UPDATE public.zenly_users
    SET password_hash = ${password_hash}, updated_at = now()
    WHERE id = ${userId}
    RETURNING id
  `) as unknown as Array<{ id: string }>;
  return rows.length > 0;
}

export async function deleteUser(userId: string): Promise<boolean> {
  if (!authStoreReady()) return false;

  if (!sql) {
    const index = memory.users.findIndex((item) => item.id === userId);
    if (index < 0) return false;
    memory.users.splice(index, 1);
    await deleteSessionsForUser(userId);
    return true;
  }

  const rows = (await sql`
    DELETE FROM public.zenly_users WHERE id = ${userId} RETURNING id
  `) as unknown as Array<{ id: string }>;
  return rows.length > 0;
}
