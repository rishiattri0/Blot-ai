-- Blot schema for Postgres (Neon-compatible)
-- Run once against a fresh database:
--   psql "$DATABASE_URL" -f lib/db/schema.sql
--
-- This schema intentionally has no chat, message, mood or activity tables.
-- Conversations and check-ins live in the browser tab only.

CREATE TABLE IF NOT EXISTS public.zenly_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.zenly_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.zenly_users(id) ON DELETE CASCADE,
  session_token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_zenly_sessions_token
  ON public.zenly_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_zenly_sessions_user_id
  ON public.zenly_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_zenly_sessions_expires
  ON public.zenly_sessions(expires_at);

-- The unique constraint above is case-sensitive; the app lowercases every
-- address before writing, so one row per address is still guaranteed.

-- If this database was provisioned by an earlier, chat-storing version of the
-- app, those tables are unused by this code. Dropping them is safe:
--
-- DROP TABLE IF EXISTS public.zenly_chat_messages;
-- DROP TABLE IF EXISTS public.zenly_chat_sessions;
-- DROP TABLE IF EXISTS public.zenly_mood_entries;
-- DROP TABLE IF EXISTS public.zenly_activities;
