import { sql } from "drizzle-orm";
import { createTestDb } from "../support/db";

/**
 * Clears sign-in rate limit counters so repeated runs never hit the hourly cap.
 * @returns when the counters are gone
 */
export async function clearRateLimits(): Promise<void> {
  const db = createTestDb();
  try {
    await db.execute(sql`delete from rate_limits`);
  } finally {
    await db.$client.end();
  }
}

export default clearRateLimits;
