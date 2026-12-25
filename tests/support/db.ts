import { sql } from "drizzle-orm";
import { existsSync } from "node:fs";
import {
  createDb,
  type Database,
} from "../../src/infrastructure/db/connection";
import { seedDatabase } from "../../src/infrastructure/db/seed/run";

/**
 * Connects to the test branch, loading .env.local when the variables are absent.
 * @returns a Drizzle instance the caller closes with `$client.end()`
 */
export function createTestDb(): Database {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is not set");
  if (url === process.env.DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  }
  return createDb(url);
}

/**
 * Lists the application tables of the connected database.
 * @param db target database
 * @returns table names in the public schema
 */
export async function tableNames(db: Database): Promise<string[]> {
  const { rows } = await db.execute<{ tablename: string }>(
    sql`select tablename from pg_tables where schemaname = 'public' order by 1`,
  );
  return rows.map((row) => row.tablename);
}

/**
 * Empties every table on the test database and seeds it again.
 * @param now seeding time
 * @returns when the data is ready
 */
export async function resetTestDb(now?: Date): Promise<void> {
  const db = createTestDb();
  try {
    const names = (await tableNames(db)).map((name) => `"${name}"`);
    await db.execute(sql.raw(`truncate ${names.join(", ")} cascade`));
    await seedDatabase(db, now);
  } finally {
    await db.$client.end();
  }
}
