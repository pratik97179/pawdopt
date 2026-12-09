import { getDb } from "../src/infrastructure/db/client";
import { migrateDatabase } from "../src/infrastructure/db/migrate";

async function main() {
  const db = getDb();
  const includeTestTables = process.env.DB_TARGET === "test";
  await migrateDatabase(db, { includeTestTables });
  await db.$client.end();
  console.log(`Migrated the ${includeTestTables ? "test" : "main"} database.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
