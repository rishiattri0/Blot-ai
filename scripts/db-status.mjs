import { neon } from "@neondatabase/serverless";

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED or DATABASE_URL.");
  process.exit(1);
}

const sql = neon(connectionString);

if (process.argv.includes("--revoke-latest")) {
  const revoked = await sql`
    DELETE FROM public.zenly_sessions
    WHERE id = (
      SELECT id FROM public.zenly_sessions
      ORDER BY created_at DESC
      LIMIT 1
    )
    RETURNING id
  `;
  console.log(`revoked=${revoked.length}`);
}

const tables = await sql`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
  ORDER BY table_name
`;
const [users] = await sql`SELECT count(*)::int AS count FROM public.zenly_users`;
const [sessions] = await sql`SELECT count(*)::int AS count FROM public.zenly_sessions`;

console.log(
  JSON.stringify({
    tables: tables.map((row) => row.table_name),
    users: users.count,
    sessions: sessions.count,
  })
);
