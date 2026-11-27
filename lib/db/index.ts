import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
let client: ReturnType<typeof neon> | null = null;

if (connectionString) {
  try {
    client = neon(connectionString);
  } catch {
    // Never print the connection string or its error message.
    console.error("[blot] database client could not be created from DATABASE_URL");
    client = null;
  }
} else if (process.env.NODE_ENV !== "production") {
  console.warn(
    "[blot] DATABASE_URL is not set — development credential fallback is in memory. Production requires Postgres."
  );
}

export const sql = client;

export type Row = Record<string, unknown>;
