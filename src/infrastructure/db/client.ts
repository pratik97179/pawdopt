import { createDb, type Database } from "./connection";
import { databaseUrl } from "./url";

// Reused across dev hot reloads so each reload does not open another pool.
const cache = globalThis as unknown as { pawdoptDb?: Database };

/**
 * Returns the shared database, connecting on first use.
 * @returns the Drizzle instance
 */
export function getDb(): Database {
  return (cache.pawdoptDb ??= createDb(databaseUrl()));
}
