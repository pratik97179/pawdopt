import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import { cardAnnouncement } from "@/ui/pets/MatchDeck/deckCard.utils";
import { petCard } from "@/ui/pets/petCard";
import type { LoosenSuggestion, Summary } from "./criteriaResult";

export const DECK_SIZE = 9;

/**
 * Turns a page of matches into the count, place and deck cards the screen shows.
 * @param page matches from GetMatches
 * @param loosen the change to suggest when nothing fits, if any
 * @returns summary with the total as the count and one card per item
 */
export function toMatchSummary(
  page: MatchPage,
  loosen: LoosenSuggestion | null = null,
): Summary {
  return {
    ok: true,
    count: page.total,
    place: page.place,
    radiusKm: page.radiusKm,
    hidden: page.hidden,
    loosen,
    cards: page.items.map(({ pet, traits }) => ({
      ...petCard(pet, traits),
      announce: cardAnnouncement(pet.name, pet.breed, pet.ageMonths),
    })),
  };
}
