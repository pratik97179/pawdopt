import type { BrowseCandidate } from "@/application/ports/PetRepository";
import type { PetTileData } from "@/ui/pets/PetTile/PetTile";
import { ageLabel } from "@/ui/pets/MatchDeck/deckCard.utils";
import { petCard } from "@/ui/pets/petCard";

/**
 * Turns a browse result into the content a PetTile shows.
 * @param candidate pet with its traits
 * @returns serialisable tile data
 */
export function toTile({
  pet,
  reserved,
  traits,
}: Pick<BrowseCandidate, "pet" | "reserved" | "traits">): PetTileData {
  return {
    ...petCard(pet, traits),
    age: pet.ageMonths === null ? null : ageLabel(pet.ageMonths),
    reserved,
  };
}
