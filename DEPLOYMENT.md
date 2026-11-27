# Deploying Blot

Target: Vercel (Node runtime) + a Neon-compatible Postgres database + Groq.

## 1. Database

The repository is linked to Neon project **blot** (`cool-flower-82755464`), branch `production`.

```bash
npm i -g neon@latest          # or npx neon@latest
neon init -y --org-id org-tiny-bonus-12149898 --project-id cool-flower-82755464 --branch production --services postgres
neon deploy                   # writes DATABASE_URL / DATABASE_URL_UNPOOLED to .env.local
npm run db:schema             # applies lib/db/schema.sql
```

`neon deploy` provisions the Postgres policy declared in `neon.ts` and pulls the connection strings. Use the **pooled** `DATABASE_URL` in Vercel; `DATABASE_URL_UNPOOLED` is only for schema changes.

This creates `zenly_users` and `zenly_sessions` only.

If the database was provisioned by an older version of this app, it may still contain unused chat/mood/activity tables. Dropping them is safe and removes the last place conversation text could have lived:

```sql
DROP TABLE IF EXISTS public.zenly_chat_messages;
DROP TABLE IF EXISTS public.zenly_chat_sessions;
DROP TABLE IF EXISTS public.zenly_mood_entries;
DROP TABLE IF EXISTS public.zenly_activities;
```

## 2. Environment variables

In Vercel → Project → Settings → Environment Variables, for Production and Preview:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the pooled Postgres connection string |
| `GROQ_API_KEY` | a Groq API key from console.groq.com |
| `GROQ_MODEL` | optional, defaults to `openai/gpt-oss-120b` |

Do not add `SESSION_SECRET`, `NEXTAUTH_URL` or `NEXTAUTH_SECRET`. They are not read.

## 3. Deploy

1. Import the repository into Vercel. Framework: Next.js, build `npm run build`, output auto-detected.
2. Deploy. The chat route declares `maxDuration = 30` and `vercel.json` pins the same limit for `app/api/chat/route.ts`, which is what the streaming response expects.
3. Session cookies are `secure` in production, so the deployment must be served over HTTPS. Vercel does this by default.

## 4. Post-deploy checks

Run these on the real origin:

1. `/` renders the landing page with the hard-bordered hero and no gradient panels.
2. `/chat` redirects to `/login?next=/chat` when signed out.
3. Sign up with a weak password → 400; with a valid one → 200 and an `httpOnly` `blot_session` cookie.
4. Duplicate signup → 409 with the generic message; wrong password → 401 `That email and password don't match.`
5. Send a message; confirm tokens stream into the receipt and Blot moves thinking → speaking → idle.
6. Remove `GROQ_API_KEY` in a preview environment and confirm the in-character fallback appears instead of a 500.
7. Send a crisis phrase; confirm the support card appears without a model call.
8. Change the name and password in `/dashboard`; confirm other sessions are signed out after a password change.
9. Type the email to delete the account; confirm the session is gone and `/chat` redirects.
10. Check response headers include `Content-Security-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy` and HSTS.
11. Confirm the database has no message rows after a conversation: `SELECT count(*) FROM zenly_chat_messages;` should not exist or should stay empty.
12. Delete the user's row from `zenly_sessions` in Neon, then reload `/chat`; expect a 307 to `/login` and a cleared `blot_session` cookie. This proves the proxy is validating the session against Postgres, not trusting the cookie.

## 5. Operational notes

- **Rate limits are in-memory per instance.** Vercel may run several instances, so the effective limit is per warm instance. If abuse becomes a problem, move the counters to a shared store (Upstash/Redis or a Postgres table with no message content).
- **Driver.** `@neondatabase/serverless` HTTP is used for single-statement queries in Node functions and the proxy. If you add interactive transactions or move to sustained high query volume on Vercel Fluid compute, switch to `pg` plus `@vercel/functions`' `attachDatabasePool`.
- **Server logs.** Only error names, codes and provider HTTP statuses are logged. Keep it that way: do not add request-body logging around `/api/chat`.
- **CSP.** Inline scripts are allowed for Next's hydration bootstrap. A nonce-based CSP is the next step if you need a stricter policy.
- **No email provider.** There is no password reset or verification. If you add one, keep reset tokens out of logs and out of the chat tables.
