import { expect, it } from "vitest";
import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import { pet as traits } from "@/domain/matching/fixtures";
import { toMatchSummary } from "./matchSummary";

const page: MatchPage = {
  total: 12,
  hidden: 0,
  nextCursor: null,
  radiusKm: 10,
  place: { name: "Indiranagar", lat: 12.97, lng: 77.64 },
  items: [
    {
      pet: {
        id: "p1",
        name: "Biscuit",
        species: "dog",
        breed: "Beagle",
        sex: "male",
        ageMonths: 24,
        maxAloneHours: 4,
        photo: { pathBase: "/seed/biscuit", alt: "Biscuit the beagle" },
      },
      traits: traits({ goodWithCats: "no", goodWithDogs: "unknown", maxAloneHours: 4, distanceKm: 3.2, waitingDays: 41 }),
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
  expect(summary.place?.name).toBe("Indiranagar");
  expect(summary.cards).toEqual([
    {
      id: "p1",
      name: "Biscuit",
      species: "dog",
      announce: "Biscuit, beagle, 2 years",
      breed: "Beagle",
      about: "Beagle, 2 years, male",
      distanceShort: "3 km",
      facts: [
        { text: "Good with kids", sticker: "kids" },
        { text: "Settles in flats", sticker: "flat" },
        { text: "Fine alone for 4 hours", sticker: "few" },
      ],
      waitingDays: 41,
      photo: { pathBase: "/seed/biscuit", alt: "Biscuit the beagle" },
    },
  ]);
});

it("carries the hidden count and the loosening suggestion", () => {
  const loosen = {
    label: "Widen to 25 km",
    selection: { home: "flat", household: "adults", away: "few_hours" },
  } as const;
  const summary = toMatchSummary({ ...page, total: 0, hidden: 3 }, [], loosen);
  expect(summary.hidden).toBe(3);
  expect(summary.loosen).toEqual(loosen);
});
