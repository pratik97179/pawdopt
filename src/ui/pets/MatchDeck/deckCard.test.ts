import { expect, it } from "vitest";
import { ageLabel } from "./deckCard.utils";

it.each([
  [1, "1 month"],
  [8, "8 months"],
  [12, "1 year"],
  [30, "2 years"],
])("formats %i months as %s", (months, text) => {
  expect(ageLabel(months)).toBe(text);
});
