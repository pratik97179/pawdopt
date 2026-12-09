import type { BrowseCandidate } from "@/application/ports/PetRepository";
import type { PetTileData } from "@/ui/design-system/patterns/PetTile";
import {
  ageLabel,
  distanceLabel,
} from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

/**
 * Turns a browse result into the content a PetTile shows.
 * @param candidate pet with its distance from the chosen area
 * @returns serialisable tile data with "Breed, age" as the detail line
 */
export function toTile({
  pet,
  reserved,
  distanceKm,
}: Pick<BrowseCandidate, "pet" | "reserved" | "distanceKm">): PetTileData {
  const detail =
    pet.ageMonths === null
      ? pet.breed
      : `${pet.breed}, ${ageLabel(pet.ageMonths)}`;
  return {
    id: pet.id,
    name: pet.name,
    detail,
    distance: distanceLabel(distanceKm),
    reserved,
    photo: pet.photo,
  };
}
