import { describe, expect, it } from "vitest";
import type { BrowseCandidate } from "@/application/ports/PetRepository";
import { pet as traits } from "@/domain/matching/fixtures";
import { toTile } from "./petTile";

type Input = Parameters<typeof toTile>[0];

const candidate = (
  over: Partial<BrowseCandidate["pet"]> = {},
  reserved = false,
): Input => ({
  pet: {
    id: "a",
    name: "Biscuit",
    species: "dog",
    breed: "Beagle",
    sex: "male",
    ageMonths: 26,
    maxAloneHours: 6,
    photo: null,
    ...over,
  },
  reserved,
  traits: traits({ distanceKm: 3.2, waitingDays: 41 }),
});

describe("toTile", () => {
  it("formats the age and rounds the distance", () => {
    expect(toTile(candidate())).toMatchObject({
      name: "Biscuit",
      age: "2 years",
      breed: "Beagle",
      distanceShort: "3 km",
      reserved: false,
      waitingDays: 41,
    });
  });

  it("leaves out an unknown age", () => {
    expect(toTile(candidate({ ageMonths: null })).age).toBeNull();
  });

  it("shortens a distance under a kilometre", () => {
    const tile = toTile({ ...candidate(), traits: traits({ distanceKm: 0.4 }) });
    expect(tile.distanceShort).toBe("<1 km");
  });

  it("carries the reserved flag", () => {
    expect(toTile(candidate({}, true)).reserved).toBe(true);
  });
});
