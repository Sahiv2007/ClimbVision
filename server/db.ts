import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

let pool: Pool | null = null;
let db: NodePgDatabase<typeof schema> | null = null;

/** Lazily connects so the app can still boot (in dev) without a database configured. */
export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!db) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
    // An idle client erroring (e.g. the DB restarting) must not crash the process.
    pool.on("error", (err) => console.error("[db] idle client error:", err.message));
    db = drizzle(pool, { schema });
  }
  return db;
}

export async function closeDb() {
  await pool?.end();
  pool = null;
  db = null;
}
