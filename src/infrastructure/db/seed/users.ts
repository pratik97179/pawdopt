import { sql } from "drizzle-orm";
import type { Transaction } from "../connection";
import { adopterProfiles, users } from "../schema";
import { seedId } from "./ids";
import type { LocalityName } from "./localities";

export const TEST_USERS = {
  adopter: {
    email: "adopter@test.pawdopt.dev",
    name: "Asha Rao",
    role: "adopter",
  },
  newAdopter: {
    email: "new-adopter@test.pawdopt.dev",
    name: "Neel Iyer",
    role: "adopter",
  },
  staff: {
    email: "staff@test.pawdopt.dev",
    name: "Sameer Khan",
    role: "shelter_staff",
  },
  pending: {
    email: "pending@test.pawdopt.dev",
    name: "Priya Nair",
    role: "shelter_staff",
  },
} as const;

export type TestUserKey = keyof typeof TEST_USERS;

export const ADOPTER_PROFILE = {
  homeType: "flat",
  tenure: "rent",
  landlordAllowsPets: true,
  hasGarden: false,
  adults: 2,
  children: 1,
  childrenAges: "7",
  otherPets: { cats: 0, dogs: 0, other: "" },
  hoursAway: 4,
  carePlan: "My partner works from home three days a week.",
  experience: "had_pets",
  motivation: "We have room, time and a child who asks every week.",
} as const;

/**
 * Inserts the four test accounts and the one complete adopter profile.
 * @param tx seed transaction
 * @param localityIds locality id by name
 * @param now seeding time
 * @returns user id by test account
 */
export async function seedUsers(
  tx: Transaction,
  localityIds: Map<LocalityName, string>,
  now: Date,
): Promise<Record<TestUserKey, string>> {
  const saved = await tx
    .insert(users)
    .values(
      Object.values(TEST_USERS).map((user) => ({
        ...user,
        id: seedId("user", user.email),
        emailVerified: now,
        localityId: localityIds.get("Indiranagar"),
      })),
    )
    .onConflictDoUpdate({
      target: users.email,
      set: { name: sql`excluded.name`, role: sql`excluded.role` },
    })
    .returning({ id: users.id, email: users.email });

  const ids = Object.fromEntries(
    Object.entries(TEST_USERS).map(([key, user]) => [
      key,
      saved.find((row) => row.email === user.email)!.id,
    ]),
  ) as Record<TestUserKey, string>;

  await tx
    .insert(adopterProfiles)
    .values({ ...ADOPTER_PROFILE, userId: ids.adopter, completedAt: now })
    .onConflictDoNothing();

  return ids;
}
