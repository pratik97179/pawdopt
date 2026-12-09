import { eq } from "drizzle-orm";
import { afterAll, expect, it } from "vitest";
import { createTestDb } from "../../../../tests/support/db";
import { adopterProfiles, localities, users } from "../schema";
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

it("writes the locality to the user and the radius to the profile", async () => {
  const [user] = await db
    .insert(users)
    .values({
      email: `area-${Date.now()}@test.pawdopt.dev`,
      role: "adopter",
    })
    .returning({ id: users.id });
  const [area] = await db
    .select({ id: localities.id })
    .from(localities)
    .limit(1);
  try {
    const selection = {
      home: "flat",
      household: "adults",
      away: "few_hours",
      radiusKm: 25,
    } as const;

    await repo.saveCriteria(user.id, { ...selection, localityId: area.id });

    expect(await repo.findCriteria(user.id)).toEqual({
      ...selection,
      localityId: area.id,
    });
    const [saved] = await db
      .select({ localityId: users.localityId })
      .from(users)
      .where(eq(users.id, user.id));
    expect(saved.localityId).toBe(area.id);
  } finally {
    await db.delete(adopterProfiles).where(eq(adopterProfiles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  }
});
