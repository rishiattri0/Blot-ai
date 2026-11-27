import { readFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED or DATABASE_URL.");
  process.exit(1);
}

const sql = neon(connectionString);
const schemaPath = path.resolve(process.cwd(), "lib/db/schema.sql");
const raw = await readFile(schemaPath, "utf8");

// Strip SQL line comments, then run each statement separately: the Neon HTTP
// driver sends one statement per request.
const statements = raw
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

const tables = await sql`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
  ORDER BY table_name
`;

console.log(`Applied ${statements.length} statement(s).`);
console.log(`Public tables: ${tables.map((row) => row.table_name).join(", ")}`);
