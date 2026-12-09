import { expect, it } from "vitest";
import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import { toMatchSummary } from "./matchSummary";

const page: MatchPage = {
  total: 12,
  nextCursor: null,
  radiusKm: 10,
  locality: { id: "l1", name: "Indiranagar", lat: 12.97, lng: 77.64 },
  items: [
    {
      pet: {
        id: "p1",
        name: "Biscuit",
        species: "dog",
        breed: "Beagle",
        ageMonths: 24,
        shelterName: "Paws",
        maxAloneHours: 4,
        photo: { pathBase: "/seed/biscuit", alt: "Biscuit the beagle" },
      },
      score: 80,
      reasons: ["Fine in a flat", "Good with kids"],
      distanceKm: 3.2,
      waitingDays: 41,
    },
  ],
};

it("keeps the total as the count and builds a card per item", () => {
  const summary = toMatchSummary(page);
  expect(summary.count).toBe(12);
  expect(summary.locality).toBe("Indiranagar");
  expect(summary.cards).toEqual([
    {
      id: "p1",
      name: "Biscuit",
      detail: "Beagle, 2 years, 3 km away",
      reasons: ["Fine in a flat", "Good with kids"],
      waitingDays: 41,
      photo: { pathBase: "/seed/biscuit", alt: "Biscuit the beagle" },
    },
  ]);
});
