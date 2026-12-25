import { afterAll, beforeAll, expect, it } from "vitest";
import { createTestDb, resetTestDb } from "../../../../tests/support/db";
import { DrizzlePetRepository } from "./DrizzlePetRepository";
import { getMatches } from "@/application/use-cases/discovery/GetMatches";

const db = createTestDb();
const deps = { pets: new DrizzlePetRepository(db) };
const answers = {
  home: "flat",
  household: "adults",
  away: "few_hours",
  place: { name: "Indiranagar", lat: 12.971891, lng: 77.641154 },
} as const;

beforeAll(() => resetTestDb());
afterAll(() => db.$client.end());

it("matches seeded pets for the default home description", async () => {
  const result = await getMatches(deps, { criteria: answers });

  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.place?.name).toBe("Indiranagar");
  expect(result.value.total).toBeGreaterThan(0);
  expect(result.value.items.length).toBe(result.value.total);
  for (const item of result.value.items) {
    expect(item.distanceKm).toBeLessThanOrEqual(10);
    expect(item.pet.maxAloneHours).toBeGreaterThanOrEqual(3);
  }
  const scores = result.value.items.map((i) => i.score);
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
});

it("counts the total across pages", async () => {
  const all = await getMatches(deps, { criteria: answers });
  const page = await getMatches(deps, { criteria: answers, limit: 2 });

  expect(all.ok && page.ok).toBe(true);
  if (!all.ok || !page.ok) return;
  expect(page.value.items).toHaveLength(2);
  expect(page.value.total).toBe(all.value.total);
});

it("only shrinks the set when constraints are added", async () => {
  const loose = await getMatches(deps, {
    criteria: { ...answers, home: "house" },
  });
  const strict = await getMatches(deps, {
    criteria: { home: "flat", household: "kids", away: "most_of_day" },
  });

  expect(loose.ok && strict.ok).toBe(true);
  if (!loose.ok || !strict.ok) return;
  expect(strict.value.total).toBeLessThanOrEqual(loose.value.total);
  for (const item of strict.value.items) {
    expect(item.pet.maxAloneHours).toBeGreaterThanOrEqual(7);
  }
});

it("keeps radius 0 to the place's own streets", async () => {
  const result = await getMatches(deps, {
    criteria: { ...answers, radiusKm: 0 },
  });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  for (const item of result.value.items) {
    expect(item.distanceKm).toBeLessThanOrEqual(1);
  }
});
