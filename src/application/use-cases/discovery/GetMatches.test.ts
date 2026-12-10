import { describe, expect, it } from "vitest";
import { InMemoryPets } from "../../../../tests/support/InMemoryDiscovery";
import type { MatchCandidate } from "../../ports/PetRepository";
import { pet as traits } from "@/domain/matching/fixtures";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import { InMemoryDismissals } from "../../../../tests/support/InMemoryDismissals";
import { getMatches } from "./GetMatches";

const place = { name: "Indiranagar", lat: 12.971891, lng: 77.641154 };

const candidate = (
  id: string,
  over: Partial<MatchablePet> = {},
): MatchCandidate => ({
  pet: {
    id,
    name: id,
    species: "dog",
    breed: "Indie",
    ageMonths: 24,
    shelterName: "Riverside",
    maxAloneHours: 8,
    photo: null,
  },
  traits: traits(over),
});

const answers = {
  home: "flat",
  household: "adults",
  away: "few_hours",
  place,
} as const;

const run = (rows: MatchCandidate[], input: object = {}) =>
  getMatches(
    { pets: new InMemoryPets(rows) },
    { criteria: answers, ...input },
  );

const valueOf = async (rows: MatchCandidate[], input?: object) => {
  const result = await run(rows, input);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
};

describe("getMatches", () => {
  it("orders by score descending, then waiting days descending", async () => {
    const page = await valueOf([
      candidate("far", { distanceKm: 6 }),
      candidate("near-old", { distanceKm: 1, waitingDays: 30 }),
      candidate("near-new", { distanceKm: 1, waitingDays: 0 }),
      candidate("tie-a", { distanceKm: 3, waitingDays: 9 }),
      candidate("tie-b", { distanceKm: 3, waitingDays: 90 }),
    ]);
    expect(page.items.map((i) => i.pet.id)).toEqual([
      "tie-b",
      "near-old",
      "tie-a",
      "near-new",
      "far",
    ]);
  });

  it("breaks an equal score by the longer wait", async () => {
    const page = await valueOf([
      candidate("a", { distanceKm: 2, waitingDays: 300 }),
      candidate("b", { distanceKm: 0, waitingDays: 300 }),
      candidate("c", { distanceKm: 2, waitingDays: 600 }),
    ]);
    const scores = page.items.map((i) => i.score);
    expect(scores).toEqual([...scores].sort((x, y) => y - x));
    expect(page.items.map((i) => i.pet.id)).toEqual(["b", "c", "a"]);
  });

  it("counts every match, not the page", async () => {
    const rows = Array.from({ length: 5 }, (_, i) => candidate(`p${i}`));
    const page = await valueOf(rows, { limit: 2 });
    expect(page.total).toBe(5);
    expect(page.items).toHaveLength(2);
    expect(page.nextCursor).not.toBeNull();
  });

  it("walks every page through the cursor without repeats", async () => {
    const rows = Array.from({ length: 5 }, (_, i) =>
      candidate(`p${i}`, { waitingDays: i * 7 }),
    );
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page = await valueOf(rows, { limit: 2, cursor });
      seen.push(...page.items.map((i) => i.pet.id));
      cursor = page.nextCursor;
    } while (cursor);
    expect(seen).toHaveLength(5);
    expect(new Set(seen).size).toBe(5);
  });

  it("limits reasons to three", async () => {
    const page = await valueOf([candidate("p")], {
      criteria: { ...answers, household: "kids" },
    });
    expect(page.items[0].reasons).toHaveLength(3);
  });

  it("reports the chosen place and the default radius", async () => {
    const page = await valueOf([]);
    expect(page.place).toEqual(place);
    expect(page.radiusKm).toBe(10);
    expect(page.total).toBe(0);
  });

  it("drops pets that fail a hard constraint", async () => {
    const page = await valueOf([
      candidate("ok"),
      candidate("not-flat", { flatFriendly: false }),
      candidate("too-far", { distanceKm: 11 }),
    ]);
    expect(page.items.map((i) => i.pet.id)).toEqual(["ok"]);
  });

  it("returns VALIDATION for bad input and a bad cursor", async () => {
    const bad = await run([], { criteria: { ...answers, home: "castle" } });
    expect(bad).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
    const cursor = await run([], { cursor: "%%%" });
    expect(cursor).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
  });

  it("searches the whole city when no place is chosen", async () => {
    const page = await valueOf([candidate("far", { distanceKm: 25 })], {
      criteria: { ...answers, place: undefined, radiusKm: 5 },
    });
    expect(page.place).toBeNull();
    expect(page.radiusKm).toBe(30);
    expect(page.items.map((i) => i.pet.id)).toEqual(["far"]);
  });

  it("treats a radius of 0 as the place's own streets", async () => {
    const page = await valueOf(
      [candidate("near", { distanceKm: 0.6 }), candidate("next", { distanceKm: 2 })],
      { criteria: { ...answers, radiusKm: 0 } },
    );
    expect(page.radiusKm).toBe(0);
    expect(page.items.map((i) => i.pet.id)).toEqual(["near"]);
  });

  describe("dismissals", () => {
    const rows = [candidate("a"), candidate("b"), candidate("c")];
    const now = new Date("2026-12-09T00:00:00Z");
    const deps = (dismissals: InMemoryDismissals) => ({
      pets: new InMemoryPets(rows),
      dismissals,
    });

    it("leaves out an adopter's active dismissals and counts them as hidden", async () => {
      const dismissals = new InMemoryDismissals(["a", "b", "c"]);
      await dismissals.dismiss("u1", "a", new Date("2027-01-01T00:00:00Z"));
      await dismissals.dismiss("u1", "b", new Date("2026-12-01T00:00:00Z"));

      const result = await getMatches(
        deps(dismissals),
        { criteria: answers },
        { userId: "u1", now },
      );

      expect(result.ok && result.value.items.map((i) => i.pet.id)).toEqual([
        "b",
        "c",
      ]);
      expect(result.ok && result.value.total).toBe(2);
      expect(result.ok && result.value.hidden).toBe(1);
    });

    it("leaves out ids a guest remembers", async () => {
      const result = await getMatches(
        deps(new InMemoryDismissals()),
        { criteria: answers },
        { dismissedPetIds: ["a", "b", "c"] },
      );

      expect(result.ok && result.value.total).toBe(0);
      expect(result.ok && result.value.hidden).toBe(3);
    });
  });
});
