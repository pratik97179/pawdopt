import { migrate } from "drizzle-orm/neon-serverless/migrator";
import path from "node:path";
import type { Database } from "./connection";

const folder = (name: string) =>
  path.join(process.cwd(), "src/infrastructure/db", name);

/**
 * Applies pending migrations.
 * @param db target database
 * @param options includeTestTables adds the tables only tests use
 * @returns when the schema is up to date
 */
export async function migrateDatabase(
  db: Database,
  { includeTestTables }: { includeTestTables: boolean },
): Promise<void> {
  await migrate(db, { migrationsFolder: folder("migrations") });
  if (!includeTestTables) return;
  await migrate(db, {
    migrationsFolder: folder("test-migrations"),
    migrationsTable: "__drizzle_test_migrations",
  });
}
