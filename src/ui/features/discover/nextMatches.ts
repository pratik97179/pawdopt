import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

export const DECK_LEAD = 4;
export const ALSO_GOOD_FIT_SIZE = 4;

/**
 * Picks the matches that follow the first four in the ranking.
 * @param cards matches in rank order
 * @returns up to four pets, or none when there are fewer than five matches
 */
export function nextMatches(
  cards: readonly DeckCardData[],
): readonly DeckCardData[] {
  return cards.slice(DECK_LEAD, DECK_LEAD + ALSO_GOOD_FIT_SIZE);
}
