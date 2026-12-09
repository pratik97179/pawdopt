import { afterAll, beforeAll, expect, it } from "vitest";
import { createTestDb, resetTestDb } from "../../../../tests/support/db";
import { browsePets } from "@/application/use-cases/discovery/BrowsePets";
import { BROWSE_SORTS } from "@/domain/pet/browseSort";
import { DrizzleLocalityRepository } from "./DrizzleLocalityRepository";
import { DrizzlePetRepository } from "./DrizzlePetRepository";

const db = createTestDb();
const deps = {
  pets: new DrizzlePetRepository(db),
  localities: new DrizzleLocalityRepository(db),
};
const answers = { home: "flat", household: "adults", away: "few_hours" };

beforeAll(() => resetTestDb());
afterAll(() => db.$client.end());

const ids = async (params: Record<string, string>) => {
  const result = await browsePets(deps, params);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
};

it.each(BROWSE_SORTS)(
  "pages through every seeded pet once when sorted by %s",
  async (sort) => {
    const first = await ids({ sort, ...answers });
    expect(first.total).toBeGreaterThan(2);

    const seen: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await ids({ sort, ...answers, ...(cursor && { cursor }) });
      seen.push(...page.items.map((item) => item.pet.id));
      cursor = page.nextCursor ?? undefined;
    } while (cursor);

    expect(seen).toHaveLength(first.total);
    expect(new Set(seen).size).toBe(first.total);
  },
);

it("orders nearest by distance", async () => {
  const page = await ids({ sort: "nearest" });
  const distances = page.items.map((item) => item.distanceKm);
  expect(distances).toEqual([...distances].sort((a, b) => a - b));
});

it("defaults to newest without answers and best fit with them", async () => {
  expect((await ids({})).sort).toBe("newest");
  expect((await ids(answers)).sort).toBe("best");
});
