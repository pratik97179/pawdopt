import { describe, expect, it } from "vitest";
import { criteria, pet } from "./fixtures";
import { score } from "./score";

const plain = pet({
  goodWithKids: "unknown",
  goodWithCats: "unknown",
  goodWithDogs: "unknown",
  energy: 5,
});

describe("score", () => {
  it("adds 20 per satisfied soft trait and none for unknown", () => {
    expect(score(plain, criteria())).toBe(0);
    expect(score({ ...plain, goodWithCats: "yes" }, criteria())).toBe(20);
    expect(score({ ...plain, goodWithCats: "no" }, criteria())).toBe(0);
  });

  it("does not count the trait the adopter already required", () => {
    const p = { ...plain, goodWithKids: "yes" } as const;
    expect(score(p, criteria({ household: "kids" }))).toBe(0);
  });

  it("adds 10 energy fit only for flats", () => {
    const calm = { ...plain, energy: 3 };
    expect(score(calm, criteria())).toBe(10);
    expect(score(calm, criteria({ home: "house" }))).toBe(0);
  });

  it("subtracts 1 per km", () => {
    const p = { ...plain, goodWithCats: "yes", distanceKm: 4 } as const;
    expect(score(p, criteria())).toBe(16);
  });

  it("adds a third of the waiting days up to 15", () => {
    expect(score({ ...plain, waitingDays: 30 }, criteria())).toBe(10);
    expect(score({ ...plain, waitingDays: 400 }, criteria())).toBe(15);
  });

  it("stays within 0 to 100", () => {
    expect(score({ ...plain, distanceKm: 9 }, criteria())).toBe(0);
    const best = pet({ waitingDays: 400 });
    expect(score(best, criteria({ home: "flat" }))).toBeLessThanOrEqual(100);
  });

  it("ranks a better fit above a worse one", () => {
    const better = score(pet({ distanceKm: 1 }), criteria());
    const worse = score(pet({ distanceKm: 8 }), criteria());
    expect(better).toBeGreaterThan(worse);
  });
});
