import "./load-env";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

const globalStore = globalThis as unknown as {
  __laundryLabSql?: ReturnType<typeof postgres>;
  __laundryLabDb?: DrizzleDb;
};

export function getDb(): DrizzleDb {
  if (!globalStore.__laundryLabDb) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }

    // Single connection per instance — avoids Supabase session pooler limit in dev HMR.
    globalStore.__laundryLabSql = postgres(connectionString, {
      prepare: false,
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    globalStore.__laundryLabDb = drizzle(globalStore.__laundryLabSql, {
      schema,
    });
  }
  return globalStore.__laundryLabDb;
}

export type Database = DrizzleDb;
