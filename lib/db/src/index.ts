import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

const connectionUrl = new URL(databaseUrl);
if (connectionUrl.hostname.endsWith(".neon.tech")) {
  // Keep certificate and hostname verification explicit across pg versions.
  connectionUrl.searchParams.set("sslmode", "verify-full");
}

export const pool = new Pool({ connectionString: connectionUrl.toString() });
export const db = drizzle(pool, { schema });

export * from "./schema";
