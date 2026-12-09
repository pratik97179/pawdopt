import type { MatchPage } from "@/application/use-cases/discovery/GetMatches";
import { cardDetail } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";
import type { Summary } from "./criteriaResult";

export const DECK_SIZE = 9;

/**
 * Turns a page of matches into the count, area and deck cards the screen shows.
 * @param page matches from GetMatches
 * @returns summary with the total as the count and one card per item
 */
export function toMatchSummary(page: MatchPage): Summary {
  return {
    ok: true,
    count: page.total,
    locality: page.locality.name,
    localityId: page.locality.id,
    radiusKm: page.radiusKm,
    cards: page.items.map((item) => ({
      id: item.pet.id,
      name: item.pet.name,
      detail: cardDetail(item.pet.breed, item.pet.ageMonths, item.distanceKm),
      reasons: item.reasons,
      waitingDays: item.waitingDays,
      photo: item.pet.photo,
    })),
  };
}
