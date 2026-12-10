import { eq } from "drizzle-orm";
import { afterAll, expect, it } from "vitest";
import { createTestDb } from "../../../../tests/support/db";
import { adopterProfiles, users } from "../schema";
import { DrizzleAdopterProfileRepository } from "./DrizzleAdopterProfileRepository";

const db = createTestDb();
const repo = new DrizzleAdopterProfileRepository(db);

afterAll(() => db.$client.end());

it("creates the profile row on first save and updates it after", async () => {
  const [user] = await db
    .insert(users)
    .values({
      email: `criteria-${Date.now()}@test.pawdopt.dev`,
      role: "adopter",
    })
    .returning({ id: users.id });
  try {
    expect(await repo.findCriteria(user.id)).toBeNull();

    await repo.saveCriteria(user.id, {
      home: "house",
      household: "cat",
      away: "few_hours",
    });
    await repo.saveCriteria(user.id, {
      home: "flat",
      household: "dog",
      away: "most_of_day",
    });

    expect(await repo.findCriteria(user.id)).toEqual({
      home: "flat",
      household: "dog",
      away: "most_of_day",
    });
  } finally {
    await db.delete(adopterProfiles).where(eq(adopterProfiles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  }
});

it("stores the place and radius with the answers", async () => {
  const [user] = await db
    .insert(users)
    .values({
      email: `place-${Date.now()}@test.pawdopt.dev`,
      role: "adopter",
    })
    .returning({ id: users.id });
  try {
    const selection = {
      home: "flat",
      household: "adults",
      away: "few_hours",
      place: { name: "Indiranagar", lat: 12.971891, lng: 77.641154 },
      radiusKm: 13,
    } as const;

    await repo.saveCriteria(user.id, selection);

    expect(await repo.findCriteria(user.id)).toEqual(selection);
  } finally {
    await db.delete(adopterProfiles).where(eq(adopterProfiles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  }
});
