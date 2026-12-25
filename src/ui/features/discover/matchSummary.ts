import type { MatchCandidate } from "@/application/ports/PetRepository";
import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import { cardAnnouncement, type DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import { petCard } from "@/ui/pets/petCard";
import type { LoosenSuggestion, Summary } from "./criteriaResult";

export const DECK_SIZE = 9;

/** A pet as a deck card, with the words a screen reader hears for it. */
function deckCard({ pet, traits }: MatchCandidate): DeckCardData {
  return {
    ...petCard(pet, traits),
    announce: cardAnnouncement(pet.name, pet.breed, pet.ageMonths),
  };
}

/**
 * Turns a page of matches into the count, place and deck cards the screen shows.
 * @param page matches from GetMatches
 * @param hearted pets the viewer hearted, first hearted first
 * @param loosen the change to suggest when nothing fits, if any
 * @returns summary with the total as the count and one card per item
 */
export function toMatchSummary(
  page: MatchPage,
  hearted: readonly MatchCandidate[] = [],
  loosen: LoosenSuggestion | null = null,
): Summary {
  return {
    ok: true,
    count: page.total,
    place: page.place,
    radiusKm: page.radiusKm,
    hidden: page.hidden,
    loosen,
    cards: page.items.map(deckCard),
    hearted: hearted.map(deckCard),
  };
}
