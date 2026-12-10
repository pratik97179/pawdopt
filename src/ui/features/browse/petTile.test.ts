import { describe, expect, it } from "vitest";
import type { BrowseCandidate } from "@/application/ports/PetRepository";
import { toTile } from "./petTile";

type Input = Parameters<typeof toTile>[0];

const candidate = (
  over: Partial<BrowseCandidate["pet"]> = {},
  reserved = false,
  traits: Partial<BrowseCandidate["traits"]> = {},
): Input => ({
  pet: {
    id: "a",
    name: "Biscuit",
    species: "dog",
    breed: "Beagle",
    ageMonths: 26,
    shelterName: "Riverside",
    maxAloneHours: 6,
    photo: null,
    ...over,
  },
  reserved,
  distanceKm: 3.2,
  waitingDays: 41,
  traits: {
    flatFriendly: false,
    goodWithKids: "unknown",
    goodWithCats: "no",
    goodWithDogs: "unknown",
    maxAloneHours: 6,
    energy: 3,
    waitingDays: 41,
    distanceKm: 3.2,
    ...traits,
  },
});

describe("toTile", () => {
  it("joins breed and age and rounds the distance", () => {
    expect(toTile(candidate())).toMatchObject({
      name: "Biscuit",
      age: "2 years",
      detail: "Beagle · 2 years",
      distance: "3 km away",
      distanceShort: "3 km",
      reserved: false,
      waitingDays: 41,
    });
  });

  it("shows only the breed when the age is unknown", () => {
    const tile = toTile(candidate({ ageMonths: null }));
    expect(tile.detail).toBe("Beagle");
    expect(tile.age).toBeNull();
  });

  it("shortens a distance under a kilometre", () => {
    const tile = toTile({ ...candidate(), distanceKm: 0.4 });
    expect(tile.distanceShort).toBe("<1 km");
  });

  it("carries the reserved flag", () => {
    expect(toTile(candidate({}, true)).reserved).toBe(true);
  });

  it("lists only confirmed traits, in a fixed order", () => {
    expect(toTile(candidate()).goodWith).toEqual([]);
    expect(
      toTile(
        candidate({}, false, {
          flatFriendly: true,
          goodWithDogs: "yes",
          goodWithKids: "yes",
        }),
      ).goodWith,
    ).toEqual(["kids", "dogs", "flat"]);
  });
});
