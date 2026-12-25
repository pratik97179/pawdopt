import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as tables from "./schema";
import { testMail } from "./schema/testMail";

neonConfig.webSocketConstructor = ws;

const schema = { ...tables, testMail };

/**
 * Opens a Drizzle instance over a WebSocket pool, which supports transactions.
 * @param connectionString Postgres URL
 * @returns the instance; `$client.end()` closes its pool
 */
export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString });
  // An idle socket dropped by the server must not crash the process.
  pool.on("error", (error: Error) => console.error(error.message));
  return drizzle(pool, { schema });
}

export type Database = ReturnType<typeof createDb>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
