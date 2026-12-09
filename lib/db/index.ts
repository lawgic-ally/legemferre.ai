import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { legemFerrePgPool?: Pool };

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured for this environment.");
  }

  const pool =
    globalForDb.legemFerrePgPool ??
    new Pool({
      connectionString,
      max: 2,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });

  globalForDb.legemFerrePgPool = pool;
  return pool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}
