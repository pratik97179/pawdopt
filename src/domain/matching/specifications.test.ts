import { describe, expect, it } from "vitest";
import { criteria, pet } from "./fixtures";
import { isMatch } from "./specifications";

describe("hard constraints", () => {
  it("flat needs flat-friendly", () => {
    expect(isMatch(pet({ flatFriendly: false }), criteria())).toBe(false);
    expect(
      isMatch(pet({ flatFriendly: false }), criteria({ home: "house" })),
    ).toBe(true);
  });

  it.each([
    ["kids", { goodWithKids: "no" }],
    ["cat", { goodWithCats: "no" }],
    ["dog", { goodWithDogs: "no" }],
  ] as const)("%s household needs a yes", (household, no) => {
    expect(isMatch(pet(no), criteria({ household }))).toBe(false);
    expect(isMatch(pet(), criteria({ household }))).toBe(true);
  });

  it.each([
    ["kids", { goodWithKids: "unknown" }],
    ["cat", { goodWithCats: "unknown" }],
    ["dog", { goodWithDogs: "unknown" }],
  ] as const)(
    "unknown never satisfies the %s constraint",
    (household, unknown) => {
      expect(isMatch(pet(unknown), criteria({ household }))).toBe(false);
    },
  );

  it("adults ignores compatibility", () => {
    const p = pet({
      goodWithKids: "no",
      goodWithCats: "unknown",
      goodWithDogs: "no",
    });
    expect(isMatch(p, criteria())).toBe(true);
  });

  it("a few hours needs at least 3, most of the day at least 7", () => {
    expect(isMatch(pet({ maxAloneHours: 2 }), criteria())).toBe(false);
    expect(isMatch(pet({ maxAloneHours: 3 }), criteria())).toBe(true);
    const long = criteria({ away: "most_of_day" });
    expect(isMatch(pet({ maxAloneHours: 6 }), long)).toBe(false);
    expect(isMatch(pet({ maxAloneHours: 7 }), long)).toBe(true);
  });

  it("distance must be within the radius, inclusive", () => {
    expect(isMatch(pet({ distanceKm: 10 }), criteria())).toBe(true);
    expect(isMatch(pet({ distanceKm: 10.1 }), criteria())).toBe(false);
  });
});
