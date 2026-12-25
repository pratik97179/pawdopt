import type { BrowseCandidate } from "@/application/ports/PetRepository";
import type { PetTileData } from "@/ui/pets/PetTile/PetTile";
import { ageLabel, shortDistance } from "@/ui/pets/MatchDeck/deckCard.utils";

/**
 * Turns a browse result into the content a PetTile shows.
 * @param candidate pet with its distance and days waiting
 * @returns serialisable tile data, with a short distance for tight rows
 */
export function toTile({
  pet,
  reserved,
  distanceKm,
  waitingDays,
}: Pick<BrowseCandidate, "pet" | "reserved" | "distanceKm" | "waitingDays">): PetTileData {
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    age: pet.ageMonths === null ? null : ageLabel(pet.ageMonths),
    distanceShort: shortDistance(distanceKm),
    reserved,
    waitingDays,
    photo: pet.photo,
  };
}
