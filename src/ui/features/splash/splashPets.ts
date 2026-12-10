import type { DeckCardData } from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

type Pet = Readonly<{ name: string; breed: string; age: string; km: number; photo: string }>;

const PETS: readonly Pet[] = [
  { name: "Bruno", breed: "Golden Retriever", age: "3 years", km: 2, photo: "1552053831-71594a27632d" },
  { name: "Mochi", breed: "Corgi", age: "1 year", km: 4, photo: "1537151608828-ea2b11777ee8" },
  { name: "Pepper", breed: "Terrier", age: "2 years", km: 3, photo: "1561037404-61cd46aa615b" },
  { name: "Toffee", breed: "Pug", age: "5 years", km: 6, photo: "1517849845537-4d257902454a" },
  { name: "Biscuit", breed: "Beagle", age: "4 years", km: 1, photo: "1543466835-00a7907e9de1" },
  { name: "Coco", breed: "Labrador", age: "4 months", km: 5, photo: "1507146426996-ef05306b995a" },
];

/** Seed dogs shown as deck prints on the splash, whatever the deck holds. */
export const SPLASH_PETS: readonly DeckCardData[] = PETS.map((pet) => ({
  id: `splash-${pet.photo}`,
  name: pet.name,
  announce: pet.name,
  about: `${pet.breed}, ${pet.age}`,
  detail: `${pet.breed}, ${pet.age}, ${pet.km} km away`,
  distance: `${pet.km} km`,
  reasons: [],
  waitingDays: 0,
  photo: { pathBase: `/seed/${pet.photo}`, alt: "" },
}));
