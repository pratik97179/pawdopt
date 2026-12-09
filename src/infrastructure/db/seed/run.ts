import type { Database } from "../connection";
import { seedApplications } from "./applications";
import { seedLocalities } from "./localities";
import { seedPets } from "./pets";
import { copySeedPhotos } from "./photos";
import { seedShelters } from "./shelters";
import { seedUsers } from "./users";
import { seedVisitSlots } from "./visitSlots";

/**
 * Fills a migrated database with demo data. Rows that exist are kept as they are.
 * @param db target database
 * @param now seeding time, which dates listings and visit slots
 * @returns when everything is committed
 */
export async function seedDatabase(
  db: Database,
  now: Date = new Date(),
): Promise<void> {
  const photos = await copySeedPhotos();
  await db.transaction(async (tx) => {
    const localityIds = await seedLocalities(tx);
    const userIds = await seedUsers(tx, localityIds, now);
    const shelterIds = await seedShelters(tx, localityIds, userIds, now);
    await seedPets(tx, shelterIds, photos, now);
    await seedVisitSlots(tx, shelterIds, now);
    await seedApplications(tx, shelterIds, userIds);
  });
}
