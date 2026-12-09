import { describe, expect, it } from "vitest";
import type { BrowseCandidate } from "@/application/ports/PetRepository";
import { toTile } from "./petTile";

const candidate = (
  over: Partial<BrowseCandidate["pet"]> = {},
  reserved = false,
): Pick<BrowseCandidate, "pet" | "reserved" | "distanceKm"> => ({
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
});

describe("toTile", () => {
  it("joins breed and age and rounds the distance", () => {
    expect(toTile(candidate())).toMatchObject({
      name: "Biscuit",
      detail: "Beagle, 2 years",
      distance: "3 km away",
      reserved: false,
    });
  });

  it("shows only the breed when the age is unknown", () => {
    expect(toTile(candidate({ ageMonths: null })).detail).toBe("Beagle");
  });

  it("carries the reserved flag", () => {
    expect(toTile(candidate({}, true)).reserved).toBe(true);
  });
});
