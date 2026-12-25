import type { GroomingLevel, PetSize, Species } from "@/domain/pet/Pet";

/** What a breed is usually like; the owner can change every answer. */
export type Usual = Readonly<{
  species: Species;
  weightKg: number;
  energy: number;
  exerciseHours: number;
  grooming: GroomingLevel;
}>;

const usual = (
  species: Species,
  weightKg: number,
  energy: number,
  exerciseHours: number,
  grooming: GroomingLevel,
): Usual => ({ species, weightKg, energy, exerciseHours, grooming });

export const BREEDS: Readonly<Record<string, Usual>> = {
  "Indie dog": usual("dog", 18, 3, 1, "weekly"),
  Labrador: usual("dog", 30, 4, 1.5, "weekly"),
  "Golden retriever": usual("dog", 29, 4, 1.5, "high"),
  Beagle: usual("dog", 11, 4, 1.5, "weekly"),
  Pug: usual("dog", 8, 2, 0.5, "weekly"),
  "Shih tzu": usual("dog", 6, 2, 0.5, "high"),
  "German shepherd": usual("dog", 32, 4, 2, "high"),
  Pomeranian: usual("dog", 3, 3, 0.5, "high"),
  Dachshund: usual("dog", 8, 3, 1, "weekly"),
  Rottweiler: usual("dog", 45, 3, 1.5, "weekly"),
  Boxer: usual("dog", 29, 5, 2, "weekly"),
  "Cocker spaniel": usual("dog", 13, 4, 1.5, "high"),
  Husky: usual("dog", 23, 5, 2, "high"),
  "Lhasa apso": usual("dog", 7, 2, 0.5, "high"),
  Dalmatian: usual("dog", 27, 5, 2, "weekly"),
  "Great dane": usual("dog", 60, 2, 1, "weekly"),
  "French bulldog": usual("dog", 12, 2, 0.5, "weekly"),
  Doberman: usual("dog", 35, 5, 2, "weekly"),
  "Indie cat": usual("cat", 4, 3, 0, "weekly"),
  Persian: usual("cat", 4.5, 1, 0, "high"),
  Siamese: usual("cat", 4, 4, 0, "weekly"),
  Bombay: usual("cat", 4.5, 3, 0, "weekly"),
  Bengal: usual("cat", 5, 5, 0, "weekly"),
  "Maine coon": usual("cat", 7, 3, 0, "high"),
  "British shorthair": usual("cat", 5.5, 2, 0, "weekly"),
};

const clean = (text: string) => text.trim().toLowerCase();

/**
 * Looks up what a typed breed is usually like.
 * @param breed the breed as typed
 * @returns the usual answers, or undefined for a breed not listed here
 */
export function usualFor(breed: string): Usual | undefined {
  const name = Object.keys(BREEDS).find((one) => clean(one) === clean(breed));
  return name ? BREEDS[name] : undefined;
}

/**
 * Suggests breeds that contain the typed text.
 * @param text the breed so far
 * @param species narrows the list once dog or cat is chosen
 * @returns matching breeds; none when the text already names one
 */
export function suggestBreeds(text: string, species: Species | ""): string[] {
  if (usualFor(text)) return [];
  return Object.keys(BREEDS).filter(
    (name) =>
      (!species || BREEDS[name].species === species) &&
      clean(name).includes(clean(text)),
  );
}

/** Weights up to these count as small and as medium. */
const SIZE_LIMITS_KG = { dog: [10, 25], cat: [3.5, 5.5] } as const;

/**
 * Sorts a pet into the size adopters filter by.
 * @param species dog or cat
 * @param weightKg the pet's weight
 */
export function sizeFor(species: Species, weightKg: number): PetSize {
  const [small, medium] = SIZE_LIMITS_KG[species];
  if (weightKg < small) return "small";
  return weightKg <= medium ? "medium" : "large";
}
