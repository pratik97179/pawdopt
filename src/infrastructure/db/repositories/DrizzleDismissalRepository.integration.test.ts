import { eq } from "drizzle-orm";
import { afterAll, expect, it } from "vitest";
import { createTestDb, resetTestDb } from "../../../../tests/support/db";
import { dismissals, pets, users } from "../schema";
import { DrizzleDismissalRepository } from "./DrizzleDismissalRepository";

const db = createTestDb();
const repo = new DrizzleDismissalRepository(db);

afterAll(() => db.$client.end());

it("hides a pet until the date, replaces repeats and rejects unknown pets", async () => {
  await resetTestDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `dismiss-${Date.now()}@test.pawdopt.dev`,
      role: "adopter",
    })
    .returning({ id: users.id });
  const [pet] = await db.select({ id: pets.id }).from(pets).limit(1);
  const now = new Date();
  try {
    expect(
      await repo.dismiss(user.id, pet.id, new Date(now.getTime() - 1000)),
    ).toBe(true);
    expect(await repo.activePetIds(user.id, now)).toEqual([]);

    await repo.dismiss(user.id, pet.id, new Date(now.getTime() + 86_400_000));
    expect(await repo.activePetIds(user.id, now)).toEqual([pet.id]);

    expect(
      await repo.dismiss(user.id, "0b6f2a52-1c1a-4f5e-9d4e-0a6f3a1b2c99", now),
    ).toBe(false);
  } finally {
    await db.delete(dismissals).where(eq(dismissals.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  }
});
