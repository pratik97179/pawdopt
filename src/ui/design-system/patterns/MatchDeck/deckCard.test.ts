import { expect, it } from "vitest";
import { ageLabel, cardDetail } from "./deckCard.utils";

it("joins breed, age and distance with commas", () => {
  expect(cardDetail("Beagle", 24, 3.2)).toBe("Beagle, 2 years, 3 km away");
});

it("leaves out an unknown age", () => {
  expect(cardDetail("Beagle", null, 3)).toBe("Beagle, 3 km away");
});

it("says under 1 km for very close pets", () => {
  expect(cardDetail("Beagle", 24, 0.4)).toBe(
    "Beagle, 2 years, under 1 km away",
  );
});

it.each([
  [1, "1 month"],
  [8, "8 months"],
  [12, "1 year"],
  [30, "2 years"],
])("formats %i months as %s", (months, text) => {
  expect(ageLabel(months)).toBe(text);
});
