import { expect, it } from "vitest";
import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";
import { nextMatches } from "./nextMatches";

const cards = (n: number): DeckCardData[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    name: `Pet ${i + 1}`,
    announce: "",
    detail: "",
    distance: "1 km away",
    reasons: [],
    waitingDays: 0,
    photo: null,
  }));

it("shows matches 5 to 8", () => {
  expect(nextMatches(cards(9)).map((c) => c.id)).toEqual([
    "p5",
    "p6",
    "p7",
    "p8",
  ]);
});

it("shows whatever follows the first four when fewer than eight", () => {
  expect(nextMatches(cards(6)).map((c) => c.id)).toEqual(["p5", "p6"]);
});

it("is empty with four matches or fewer", () => {
  expect(nextMatches(cards(4))).toEqual([]);
  expect(nextMatches([])).toEqual([]);
});
