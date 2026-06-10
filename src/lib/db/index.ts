import type { getDb } from "./client";

export { getDb } from "./client";
export * from "./schema";

export type Database = ReturnType<typeof getDb>;
