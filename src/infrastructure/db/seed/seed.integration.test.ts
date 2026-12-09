import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createTestDb,
  resetTestDb,
  tableNames,
} from "../../../../tests/support/db";
import type { Database } from "../connection";
import {
  adopterProfiles,
  applications,
  shelterMembers,
  shelters,
  users,
  visitSlots,
} from "../schema";
import { seedDatabase } from "./run";

const NOW = new Date("2026-12-09T06:00:00Z");

const EXPECTED_COUNTS = {
  accounts: 0,
  adopter_profiles: 1,
  application_events: 3,
  applications: 2,
  dismissals: 0,
  localities: 12,
  messages: 0,
  notification_prefs: 0,
  notifications: 0,
  pet_photos: expect.any(Number),
  pets: 24,
  rate_limits: 0,
  sessions: 0,
  shelter_members: 2,
  shelters: 4,
  shortlist_items: 0,
  test_mail: 0,
  thread_reads: 0,
  threads: 2,
  users: 4,
  verification_tokens: 0,
  visit_slots: 84,
  visits: 0,
};

describe("seeded test database", () => {
  let db: Database;

  const countRows = async () => {
    const counts: Record<string, number> = {};
    for (const name of await tableNames(db)) {
      const { rows } = await db.execute<{ n: number }>(
        sql.raw(`select count(*)::int as n from "${name}"`),
      );
      counts[name] = rows[0].n;
    }
    return counts;
  };

  beforeAll(async () => {
    await resetTestDb(NOW);
    db = createTestDb();
  });

  afterAll(async () => {
    await db?.$client.end();
  });

  it("has the expected rows and keeps them when seeded again", async () => {
    const first = await countRows();
    await seedDatabase(db, NOW);

    expect(first).toEqual(EXPECTED_COUNTS);
    expect(await countRows()).toEqual(first);
  });

  it("gives every pet between one and four photos", async () => {
    const { rows } = await db.execute<{ low: number; high: number }>(
      sql`select min(n)::int as low, max(n)::int as high from (
        select count(ph.id) as n from pets p
        left join pet_photos ph on ph.pet_id = p.id group by p.id
      ) per_pet`,
    );

    expect(rows[0].low).toBeGreaterThanOrEqual(1);
    expect(rows[0].high).toBeLessThanOrEqual(4);
  });

  it("creates the four test users in their roles", async () => {
    const rows = await db
      .select({
        email: users.email,
        role: users.role,
        completedAt: adopterProfiles.completedAt,
        shelterStatus: shelters.status,
        memberRole: shelterMembers.memberRole,
      })
      .from(users)
      .leftJoin(adopterProfiles, eq(adopterProfiles.userId, users.id))
      .leftJoin(shelterMembers, eq(shelterMembers.userId, users.id))
      .leftJoin(shelters, eq(shelters.id, shelterMembers.shelterId))
      .orderBy(users.email);

    const none = { shelterStatus: null, memberRole: null };
    const owner = { completedAt: null, memberRole: "owner" };
    expect(rows).toEqual([
      {
        ...none,
        email: "adopter@test.pawdopt.dev",
        role: "adopter",
        completedAt: NOW,
      },
      {
        ...none,
        email: "new-adopter@test.pawdopt.dev",
        role: "adopter",
        completedAt: null,
      },
      {
        ...owner,
        email: "pending@test.pawdopt.dev",
        role: "shelter_staff",
        shelterStatus: "pending",
      },
      {
        ...owner,
        email: "staff@test.pawdopt.dev",
        role: "shelter_staff",
        shelterStatus: "verified",
      },
    ]);
  });

  it("rejects a second open application for the same pet", async () => {
    const [sample] = await db
      .select()
      .from(applications)
      .where(eq(applications.status, "in_review"));
    const copy = { ...sample, id: undefined, status: "submitted" as const };

    await expect(db.insert(applications).values(copy)).rejects.toMatchObject({
      cause: { constraint: "applications_open_per_adopter_pet_idx" },
    });
  });

  it("rejects booking a slot past its capacity inside a transaction", async () => {
    const [slot] = await db.select().from(visitSlots).limit(1);
    const overbook = db.transaction((tx) =>
      tx
        .update(visitSlots)
        .set({ bookedCount: slot.capacity + 1 })
        .where(eq(visitSlots.id, slot.id)),
    );

    await expect(overbook).rejects.toMatchObject({
      cause: { constraint: "visit_slots_booked_within_capacity" },
    });
  });
});
