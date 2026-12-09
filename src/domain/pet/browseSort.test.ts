import { describe, expect, it } from "vitest";
import { sortKey } from "./browseSort";

const pet = { score: 80, distanceKm: 3, listedAt: 1000 };

describe("sortKey", () => {
  it("puts higher scores first", () => {
    expect(sortKey("best", pet)).toBeLessThan(
      sortKey("best", { ...pet, score: 60 }),
    );
  });

  it("puts closer pets first", () => {
    expect(sortKey("nearest", pet)).toBeLessThan(
      sortKey("nearest", { ...pet, distanceKm: 9 }),
    );
  });

  it("puts earlier listings first when sorting by waiting", () => {
    expect(sortKey("waiting", pet)).toBeLessThan(
      sortKey("waiting", { ...pet, listedAt: 2000 }),
    );
  });

  it("puts later listings first when sorting by newest", () => {
    expect(sortKey("newest", pet)).toBeLessThan(
      sortKey("newest", { ...pet, listedAt: 500 }),
    );
  });
});
