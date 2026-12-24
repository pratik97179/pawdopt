import type { PetProfile } from "@/application/ports/PetRepository";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import {
  ageLabel,
  WAITING_PILL_DAYS,
} from "@/ui/pets/MatchDeck/deckCard.utils";

export type Trait = Readonly<{ icon: IconName; title: string; detail: string }>;
export type Need = Readonly<{ label: string; level: number; value: string }>;

const MAX_EXERCISE_HOURS = 3;
const MAX_ALONE_HOURS = 10;
const ENERGY_LABELS = ["Very low", "Low", "Medium", "High", "Very high"];
const GROOMING = {
  low: { level: 1, value: "Now and then" },
  weekly: { level: 3, value: "Weekly" },
  high: { level: 5, value: "Most days" },
} as const;

const SEX_COPY = {
  female: { label: "Female", fixed: "spayed", fits: "she fits", possessive: "Her" },
  male: { label: "Male", fixed: "neutered", fits: "he fits", possessive: "His" },
  mixed: { label: "Mixed", fixed: "neutered", fits: "they fit", possessive: "Their" },
} as const;

/** "She fits", "he fits" or "they fit", with the matching possessive. */
export function pronouns(sex: PetProfile["sex"]) {
  const { fits, possessive } = SEX_COPY[sex];
  return { fits, possessive };
}

/** Header pills; the waiting pill appears only after a long wait. */
export function headerPills(pet: PetProfile) {
  const { label, fixed } = SEX_COPY[pet.sex];
  const pills = [
    pet.breed,
    pet.ageMonths === null ? null : ageLabel(pet.ageMonths),
    pet.neutered ? `${label}, ${fixed}` : label,
    `${pet.weightKg} kg`,
  ]
    .filter((text) => text !== null)
    .map((text) => ({ text, warm: false }));
  if (pet.waitingDays >= WAITING_PILL_DAYS) {
    pills.push({ text: `Waiting ${pet.waitingDays} days`, warm: true });
  }
  return pills;
}

function companion(
  icon: IconName,
  who: string,
  answer: PetProfile["goodWithKids"],
): Trait {
  if (answer === "yes") {
    return {
      icon,
      title: `Good with ${who}`,
      detail: "Confirmed by the owner",
    };
  }
  if (answer === "no") {
    return {
      icon,
      title: `Not suited to ${who}`,
      detail: `Needs a home without ${who}`,
    };
  }
  return { icon, title: `Unsure with ${who}`, detail: "Not tested yet" };
}

/** Four plain facts about living with the pet. */
export function traits(pet: PetProfile): readonly Trait[] {
  const health = [
    pet.vaccinated ? "vaccinated" : null,
    pet.microchipped ? "microchipped" : null,
    pet.neutered ? SEX_COPY[pet.sex].fixed : null,
  ].filter((item) => item !== null);
  const healthText = health.join(", ");
  return [
    companion("kids", "kids", pet.goodWithKids),
    {
      icon: "flat",
      title: pet.flatFriendly ? "Settles in flats" : "Needs a house",
      detail: pet.houseTrained ? "House-trained" : "Still learning house rules",
    },
    companion("cat", "cats", pet.goodWithCats),
    {
      icon: "syringe",
      title: pet.vaccinated ? "Health checked" : "Health check pending",
      detail: healthText
        ? healthText[0].toUpperCase() + healthText.slice(1)
        : "Ask the owner for details",
    },
  ];
}

/** Daily needs, each on a 1 to 5 scale with a plain label. */
export function needs(pet: PetProfile): readonly Need[] {
  const scale = (value: number, max: number) =>
    Math.min(5, Math.max(1, Math.round((value / max) * 5)));
  return [
    {
      label: "Energy",
      level: pet.energy,
      value: ENERGY_LABELS[pet.energy - 1],
    },
    {
      label: "Exercise",
      level: scale(pet.exerciseHours, MAX_EXERCISE_HOURS),
      value: `${pet.exerciseHours} h a day`,
    },
    { label: "Grooming", ...GROOMING[pet.grooming] },
    {
      label: "Alone time",
      level: scale(pet.maxAloneHours, MAX_ALONE_HOURS),
      value: `Up to ${pet.maxAloneHours} h`,
    },
  ];
}

/** Rupees in Indian digit grouping, e.g. ₹3,500. */
export function feeLabel(rupees: number): string {
  return `₹${rupees.toLocaleString("en-IN")}`;
}
