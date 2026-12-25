import { describe, expect, it } from "vitest";
import type { MatchSelection } from "./criteria";
import { loosest, relaxations } from "./loosen";

const strict: MatchSelection = {
  home: "flat",
  household: "kids",
  away: "most_of_day",
  place: { name: "Indiranagar", lat: 12.97, lng: 77.64 },
  radiusKm: 5,
};

describe("relaxations", () => {
  it("offers one single-field change per relaxable answer", () => {
    const labels = relaxations(strict).map((r) => r.label);
    expect(labels).toEqual([
      "Try a few hours",
      "Widen to 10 km",
      "Try just adults",
      "Try a house with a garden",
    ]);
    for (const { selection } of relaxations(strict)) {
      const changed = Object.keys(selection).filter(
        (k) =>
          selection[k as keyof MatchSelection] !==
          strict[k as keyof MatchSelection],
      );
      expect(changed).toHaveLength(1);
    }
  });

  it("offers nothing when already as loose as it gets", () => {
    const loose = { home: "house", household: "adults", away: "few_hours" } as const;
    expect(relaxations({ ...loose, place: strict.place, radiusKm: 30 })).toEqual([]);
    expect(relaxations({ ...loose, radiusKm: 5 })).toEqual([]);
  });

  it("widens odd radii to the next step", () => {
    expect(relaxations({ ...strict, radiusKm: 13 })[1].label).toBe("Widen to 25 km");
    expect(relaxations({ ...strict, radiusKm: 27 })[1].label).toBe("Widen to 30 km");
  });

  it("treats a missing radius as the 10 km default", () => {
    const noRadius: MatchSelection = { ...strict, radiusKm: undefined };
    expect(relaxations(noRadius)[1].selection.radiusKm).toBe(25);
  });
});

describe("loosest", () => {
  it("picks the relaxation with the most matches", async () => {
    const counts: Record<string, number> = {
      "Try a few hours": 2,
      "Widen to 10 km": 7,
      "Try just adults": 4,
      "Try a house with a garden": 0,
    };
    const result = await loosest(strict, async (candidate) => {
      const hit = relaxations(strict).find(
        (r) => JSON.stringify(r.selection) === JSON.stringify(candidate),
      );
      return counts[hit?.label ?? ""];
    });
    expect(result?.label).toBe("Widen to 10 km");
  });

  it("keeps the first of a tie", async () => {
    const result = await loosest(strict, async () => 3);
    expect(result?.label).toBe("Try a few hours");
  });

  it("returns null when no relaxation yields a match", async () => {
    expect(await loosest(strict, async () => 0)).toBeNull();
  });
});
