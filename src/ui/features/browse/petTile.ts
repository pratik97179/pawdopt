import type { BrowseCandidate } from "@/application/ports/PetRepository";
import type {
  PetTileData,
  TileTrait,
} from "@/ui/design-system/patterns/PetTile";
import {
  ageLabel,
  distanceLabel,
  shortDistance,
} from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

/**
 * Turns a browse result into the content a PetTile shows.
 * @param candidate pet with its distance, days waiting and traits
 * @returns serialisable tile data with "Breed · age" as the detail line, a short
 *   distance for tight rows, and the confirmed traits only
 */
export function toTile({
  pet,
  reserved,
  distanceKm,
  waitingDays,
  traits,
}: Pick<
  BrowseCandidate,
  "pet" | "reserved" | "distanceKm" | "waitingDays" | "traits"
>): PetTileData {
  const age = pet.ageMonths === null ? null : ageLabel(pet.ageMonths);
  const goodWith: TileTrait[] = [];
  if (traits.goodWithKids === "yes") goodWith.push("kids");
  if (traits.goodWithCats === "yes") goodWith.push("cats");
  if (traits.goodWithDogs === "yes") goodWith.push("dogs");
  if (traits.flatFriendly) goodWith.push("flat");
  return {
    id: pet.id,
    name: pet.name,
    age,
    detail: age === null ? pet.breed : `${pet.breed} · ${age}`,
    distance: distanceLabel(distanceKm),
    distanceShort: shortDistance(distanceKm),
    reserved,
    waitingDays,
    goodWith,
    photo: pet.photo,
  };
}
