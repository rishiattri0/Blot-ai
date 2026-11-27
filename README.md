# Blot

A small ink creature on a sheet of paper. You say the thing; it listens, blinks, replies in two to four sentences, and keeps nothing. The conversation lives in the tab, and the burn button dissolves it into halftone.

The visual system is strict ink and paper: `#0A0A0A` on `#F2F0EA`, two greys, 2px borders, offset hard shadows, grid lines, crop marks, a halftone body, a misregistered outline, a hatched ground shadow, and a 12fps boil. There are no gradients, frosted panels, rounded card grids, or colour accents.

## Stack

- Next.js 16 (App Router, Proxy instead of Middleware), React 19, TypeScript
- Tailwind CSS 4 plus a small hand-written design system in `app/globals.css`
- Zustand for the session-only room state
- Postgres (Neon-compatible) for accounts and sessions only
- Groq chat completions, streamed as server-sent events
- Zod for request validation, bcryptjs for password hashes

No WebGL, no canvas, no animation library. Blot is SVG and CSS, so there is no renderer to fail.

## Local development

```bash
npm install
cp env.example .env.local     # fill in DATABASE_URL (and GROQ_API_KEY for real replies)
npm run db:schema             # creates zenly_users + zenly_sessions
npm run dev
```

Open http://localhost:3000.

Without `DATABASE_URL` in development, accounts fall back to an in-memory store that disappears when the dev server restarts. Production never uses that fallback: sign-in returns 503 if the database is missing.

Without `GROQ_API_KEY`, `/api/chat` streams Blot's in-character fallback instead of calling a model. The rest of the room still works.

## Neon setup

This repository is linked to Neon project **blot** (`cool-flower-82755464`), branch `production`. To link a fresh checkout and pull the connection strings:

```bash
npm i -g neon@latest          # or use npx neon@latest in place of neon
neon init -y --org-id org-tiny-bonus-12149898 --project-id cool-flower-82755464 --branch production --services postgres
neon deploy                   # provisions neon.ts and writes .env.local
npm run db:schema             # applies lib/db/schema.sql through DATABASE_URL_UNPOOLED
```

`neon deploy` pulls `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_BRANCH`, `NEON_BRANCH_ID` and `NEON_FUNCTION_HOST_SUFFIX` into `.env.local`. Only `DATABASE_URL` is read by the app; the unpooled URL is used for schema changes. `.env*` and `.neon` are git-ignored.

The app uses `@neondatabase/serverless`'s HTTP driver. Every query is a single statement, there are no interactive transactions, and the same code runs under `next dev`, `next start` and Vercel Node functions without pool lifecycle management. If transaction-heavy work or sustained high query volume is added, switch to `pg` with `@vercel/functions`' `attachDatabasePool` for Vercel Fluid compute.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | production | Pooled Postgres/Neon connection string. Accounts and sessions only. |
| `DATABASE_URL_UNPOOLED` | migrations | Direct (unpooled) URL used by `npm run db:schema`. |
| `GROQ_API_KEY` | optional | Real model replies. Absent = in-character fallback. |
| `GROQ_MODEL` | optional | Defaults to `openai/gpt-oss-120b`. |

No `SESSION_SECRET` or `NEXTAUTH_*` variables are used. Session tokens are random 32-byte values stored in `zenly_sessions`.

## Data policy

- **No chat table.** There is no messages table in the schema. The old chat, mood and activity routes have been deleted.
- **No browser persistence of content.** Messages and check-ins exist only in React state. `localStorage` holds exactly two non-content preferences: theme and sound.
- **No content logging.** Server errors log an error name and optional code/status only.
- **One third-party request.** Sending a message sends the last ≤20 turns to Groq to write a reply. The app stores neither request nor reply.
- **Account data is minimal.** Name, lowercased email, bcrypt hash, timestamps, and session rows. Account deletion cascades sessions.
- **Database-checked sessions.** The cookie is only an opaque token. `proxy.ts` looks up the token in `zenly_sessions` and checks `expires_at` on every protected request; deleting the row revokes access immediately.

Details: `/privacy`.

## Safety

Crisis phrases are matched locally before any network call and again on the server. Both paths bypass the model, return grounding copy, open a support card with international helplines, and put Blot in a still state. An imperfect heuristic is not a crisis service; the UI says so.

## Scripts

```bash
npm run dev        # local server
npm run build      # production build
npm run start      # serve the build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run db:schema  # apply lib/db/schema.sql to Neon
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md).

## Known limits

- Rate limits are per server instance, in memory. They are not a distributed abuse system.
- There is no password reset or email verification flow yet.
- Crisis detection is regex-based client/server plus a model marker; it will miss indirect language.
- The CSP allows inline scripts because Next's hydration bootstrap is inline; moving to nonces is the next hardening step.
