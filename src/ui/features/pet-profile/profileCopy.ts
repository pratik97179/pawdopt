import type { PetProfile } from "@/application/ports/PetRepository";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import {
  ageLabel,
  WAITING_PILL_DAYS,
} from "@/ui/design-system/patterns/MatchDeck/deckCard.utils";

export type Trait = Readonly<{ icon: IconName; title: string; detail: string }>;
export type Need = Readonly<{ label: string; level: number; value: string }>;

const HOURS_PER_DAY = 24;
const MAX_EXERCISE_HOURS = 3;
const MAX_ALONE_HOURS = 10;
const ENERGY_LABELS = ["Very low", "Low", "Medium", "High", "Very high"];
const GROOMING = {
  low: { level: 1, value: "Now and then" },
  weekly: { level: 3, value: "Weekly" },
  high: { level: 5, value: "Most days" },
} as const;

/** "She" or "He", with the matching possessive. */
export function pronouns(sex: PetProfile["sex"]) {
  return sex === "female"
    ? { subject: "she", possessive: "Her" }
    : { subject: "he", possessive: "His" };
}

/** Header pills; the waiting pill appears only after a long wait. */
export function headerPills(pet: PetProfile) {
  const sex = pet.sex === "female" ? "Female" : "Male";
  const fixed = pet.sex === "female" ? "spayed" : "neutered";
  const pills = [
    pet.breed,
    pet.ageMonths === null ? null : ageLabel(pet.ageMonths),
    pet.neutered ? `${sex}, ${fixed}` : sex,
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
      detail: "Confirmed by the shelter",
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
    pet.neutered ? (pet.sex === "female" ? "spayed" : "neutered") : null,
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
        : "Ask the shelter for details",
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

/** A shelter's usual reply time in hours or whole days. */
export function replyLabel(hours: number): string {
  if (hours < HOURS_PER_DAY) return hours === 1 ? "1 hour" : `${hours} hours`;
  const days = Math.round(hours / HOURS_PER_DAY);
  return days === 1 ? "1 day" : `${days} days`;
}
