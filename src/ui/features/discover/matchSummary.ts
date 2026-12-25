import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import {
  cardAbout,
  cardAnnouncement,
  cardDetail,
  distanceLabel,
} from "@/ui/pets/MatchDeck/deckCard.utils";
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
    cards: page.items.map((item) => ({
      id: item.pet.id,
      name: item.pet.name,
      species: item.pet.species,
      announce: cardAnnouncement(
        item.pet.name,
        item.pet.breed,
        item.pet.ageMonths,
      ),
      about: cardAbout(item.pet.breed, item.pet.ageMonths),
      detail: cardDetail(item.pet.breed, item.pet.ageMonths, item.distanceKm),
      distance: distanceLabel(item.distanceKm),
      reasons: item.reasons,
      waitingDays: item.waitingDays,
      photo: item.pet.photo,
    })),
  };
}
