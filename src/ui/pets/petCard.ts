import type { PetSummary } from "@/application/ports/PetRepository";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import { REASON_COPY } from "@/domain/matching/reasons";
import type { PrintedPet } from "@/ui/pets/PetPrint/PetPrint";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import { ageLabel, shortDistance } from "./MatchDeck/deckCard.utils";

type PetFact = Readonly<{ text: string; sticker: StickerName }>;

/** What every pet photo card shows, on its front or its back. */
export type PetCardData = PrintedPet &
  Readonly<{
    name: string;
    breed: string;
    about: string;
    distanceShort: string;
    facts: readonly PetFact[];
    waitingDays: number;
  }>;

export const WAITING_PILL_DAYS = 30;
const MAX_FACTS = 4;
const LONG_ALONE_HOURS = 8;
const SEX_LABEL = { female: "female", male: "male", mixed: "mixed litter" } as const;

/**
 * Picks what is good to know about living with a pet, each with its sticker.
 * @param traits the pet's traits; only what is known to be good is listed
 * @returns up to four facts, company first
 */
export function petFacts(traits: MatchablePet): readonly PetFact[] {
  const facts: (PetFact | false)[] = [
    traits.goodWithKids === "yes" && { text: REASON_COPY.kids, sticker: "kids" },
    traits.goodWithCats === "yes" && { text: REASON_COPY.cat, sticker: "cat" },
    traits.goodWithDogs === "yes" && { text: REASON_COPY.dog, sticker: "dog" },
    traits.flatFriendly && { text: REASON_COPY.flat, sticker: "flat" },
    {
      text: REASON_COPY.alone(traits.maxAloneHours),
      sticker: traits.maxAloneHours >= LONG_ALONE_HOURS ? "most" : "few",
    },
  ];
  return facts.filter((fact) => fact !== false).slice(0, MAX_FACTS);
}

/**
 * Builds the content of a pet's photo card.
 * @param pet the pet
 * @param traits its traits, with its distance and days waiting
 * @returns serialisable card data
 */
export function petCard(pet: PetSummary, traits: MatchablePet): PetCardData {
  const age = pet.ageMonths === null ? null : ageLabel(pet.ageMonths);
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    about: [pet.breed, age, SEX_LABEL[pet.sex]].filter(Boolean).join(", "),
    distanceShort: shortDistance(traits.distanceKm),
    facts: petFacts(traits),
    waitingDays: traits.waitingDays,
    photo: pet.photo,
  };
}
