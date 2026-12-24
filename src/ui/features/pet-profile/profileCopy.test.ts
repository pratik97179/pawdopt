import { describe, expect, it } from "vitest";
import { petProfile } from "../../../../tests/support/petProfile";
import {
  feeLabel,
  headerPills,
  needs,
  traits,
} from "./profileCopy";

describe("profile copy", () => {
  it("builds header pills with commas and a warm waiting pill", () => {
    expect(headerPills(petProfile()).map((pill) => pill.text)).toEqual([
      "Golden retriever",
      "6 years",
      "Female, spayed",
      "28 kg",
      "Waiting 94 days",
    ]);
  });

  it("leaves out the waiting pill for a recent listing", () => {
    const pills = headerPills(petProfile({ waitingDays: 3 }));
    expect(pills.some((pill) => pill.warm)).toBe(false);
  });

  it("says so when compatibility is untested", () => {
    expect(traits(petProfile()).map((trait) => trait.title)).toContain(
      "Unsure with cats",
    );
  });

  it("keeps every need within 1 to 5", () => {
    const levels = needs(
      petProfile({ maxAloneHours: 0, exerciseHours: 9 }),
    ).map((need) => need.level);
    expect(levels.every((level) => level >= 1 && level <= 5)).toBe(true);
  });

  it("formats fees", () => {
    expect(feeLabel(125000)).toBe("₹1,25,000");
  });
});
