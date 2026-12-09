import { createDb, type Database } from "./connection";
import { databaseUrl } from "./url";

// Reused across dev hot reloads so each reload does not open another pool.
const cache = globalThis as unknown as { pawdoptDb?: Database };

export const db = (cache.pawdoptDb ??= createDb(databaseUrl()));
