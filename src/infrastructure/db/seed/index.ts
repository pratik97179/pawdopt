import { getDb } from "../client";
import { seedDatabase } from "./run";

async function main() {
  const db = getDb();
  await seedDatabase(db);
  await db.$client.end();
  console.log("Seeded the database.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
