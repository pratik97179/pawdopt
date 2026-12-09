import { describe, expect, it } from "vitest";
import {
  InMemoryLocalities,
  InMemoryPets,
} from "../../../../tests/support/InMemoryDiscovery";
import { pet as traits } from "@/domain/matching/fixtures";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import type { Species } from "@/domain/pet/Pet";
import type { MatchCandidate } from "../../ports/PetRepository";
import { browsePets, toBrowseFilters } from "./BrowsePets";

const locality = {
  id: "7b6f2a52-1c1a-4f5e-9d4e-0a6f3a1b2c01",
  name: "Indiranagar",
  lat: 12.971891,
  lng: 77.641154,
};

const candidate = (
  id: string,
  ageMonths: number | null,
  species: Species = "dog",
  over: Partial<MatchablePet> = {},
): MatchCandidate => ({
  pet: {
    id,
    name: id,
    species,
    breed: "Indie",
    ageMonths,
    shelterName: "Riverside",
    maxAloneHours: 8,
    photo: null,
  },
  traits: traits(over),
});

const deps = (rows: readonly MatchCandidate[]) => ({
  pets: new InMemoryPets(rows),
  localities: new InMemoryLocalities([locality]),
});

const rows = [
  candidate("pup", 6, "dog", { waitingDays: 1 }),
  candidate("young", 20, "dog", { waitingDays: 5 }),
  candidate("adult", 60, "cat", { waitingDays: 9, distanceKm: 12 }),
  candidate("senior", 120, "cat", { waitingDays: 3, goodWithKids: "no" }),
  candidate("unknown", null, "dog", { waitingDays: 2 }),
];

const ids = async (params: Record<string, string>) => {
  const result = await browsePets(deps(rows), params);
  if (!result.ok) throw new Error(result.error.message);
  return result.value.items.map((item) => item.pet.id);
};

describe("toBrowseFilters", () => {
  it("maps query keys to repository filters", () => {
    expect(
      toBrowseFilters({
        species: "cat",
        kids: true,
        radius: 5,
        reserved: true,
      }),
    ).toMatchObject({
      species: "cat",
      goodWithKids: true,
      radiusKm: 5,
      includeReserved: true,
    });
  });

  it("leaves reserved pets out by default", () => {
    expect(toBrowseFilters({}).includeReserved).toBe(false);
  });
});

describe("browsePets", () => {
  it("lists everything, longest waiting first, with no filters", async () => {
    expect(await ids({})).toEqual([
      "adult",
      "young",
      "senior",
      "unknown",
      "pup",
    ]);
  });

  it.each([
    ["baby", ["pup"]],
    ["young", ["young"]],
    ["adult", ["adult"]],
    ["senior", ["senior"]],
  ])("filters the %s age band", async (age, expected) => {
    expect(await ids({ age })).toEqual(expected);
  });

  it("combines species and trait filters", async () => {
    expect(await ids({ species: "cat", kids: "1" })).toEqual(["adult"]);
  });

  it("limits by radius", async () => {
    expect(await ids({ radius: "10" })).not.toContain("adult");
  });

  it("ignores unknown and invalid values", async () => {
    expect(
      await ids({ species: "ferret", age: "x", radius: "7", kids: "yes" }),
    ).toHaveLength(5);
  });

  it("reports the total and whether more exist", async () => {
    const result = await browsePets(deps(rows), { limit: "24" });
    expect(result).toMatchObject({
      ok: true,
      value: { total: 5, hasMore: false },
    });
  });

  it("pages by limit", async () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      candidate(`p${i}`, 24, "dog", { waitingDays: i }),
    );
    const result = await browsePets(deps(many), {});
    expect(result).toMatchObject({
      ok: true,
      value: { total: 30, hasMore: true },
    });
    if (result.ok) expect(result.value.items).toHaveLength(24);
  });

  it("returns NOT_FOUND for an unknown area", async () => {
    const result = await browsePets(deps(rows), {
      locality: "11111111-1111-4111-8111-111111111111",
    });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });
});
