import type { AreaPoint } from "@/application/ports/AreaRepository";
import type {
  Compatibility,
  GroomingLevel,
  PetSex,
  Species,
} from "@/domain/pet/Pet";
import { MAX_AGE_YEARS, MAX_WEIGHT_KG } from "@/domain/pet/listingLimits";
import { sizeFor, usualFor } from "./breeds";
import type { DraftPhoto } from "./petPhoto";

/** The listing as typed so far; an empty string is a question not answered. */
export type Draft = Readonly<{
  photos: readonly DraftPhoto[];
  name: string;
  breed: string;
  species: Species | "";
  sex: PetSex | "";
  age: string;
  ageUnit: "months" | "years";
  weightKg: string;
  vaccinated: boolean;
  neutered: boolean;
  microchipped: boolean;
  flatFriendly: boolean;
  houseTrained: boolean;
  goodWithKids: Compatibility;
  goodWithCats: Compatibility;
  goodWithDogs: Compatibility;
  maxAloneHours: number;
  exerciseHours: number;
  energy: number;
  grooming: GroomingLevel;
  story: string;
  area: AreaPoint | null;
}>;

export type DraftField = keyof Draft;
export type DraftErrors = Readonly<Partial<Record<string, string>>>;

/** Answers a known breed fills in until the owner sets them. */
const SUGGESTED = ["weightKg", "energy", "exerciseHours", "grooming"] as const;

/**
 * An unanswered listing.
 * @param area where the member already said they live, if they did
 */
export const emptyDraft = (area: AreaPoint | null): Draft => ({
  photos: [],
  name: "",
  breed: "",
  species: "",
  sex: "",
  age: "",
  ageUnit: "years",
  weightKg: "",
  vaccinated: false,
  neutered: false,
  microchipped: false,
  flatFriendly: false,
  houseTrained: false,
  goodWithKids: "unknown",
  goodWithCats: "unknown",
  goodWithDogs: "unknown",
  maxAloneHours: 4,
  exerciseHours: 1,
  energy: 3,
  grooming: "weekly",
  story: "",
  area,
});

/**
 * Fills in what the breed is usually like.
 * @param draft the listing with its breed already set
 * @param answered fields the owner set, which are left alone
 * @returns the listing with the breed's usual answers
 */
export function withUsualAnswers(
  draft: Draft,
  answered: ReadonlySet<DraftField>,
): Draft {
  const usual = usualFor(draft.breed);
  const fallback = emptyDraft(null);
  const filled = Object.fromEntries(
    SUGGESTED.filter((field) => !answered.has(field)).map((field) => {
      const value = usual?.[field] ?? fallback[field];
      return [field, field === "weightKg" ? String(value) : value];
    }),
  );
  return { ...draft, ...filled, species: usual?.species ?? draft.species };
}

type Rule = readonly [DraftField, (draft: Draft) => boolean, string];

/** What each step needs before moving on, in the order it is asked. */
const RULES: readonly (readonly Rule[])[] = [
  [
    ["photos", (d) => d.photos.length > 0, "Add at least one photo."],
    ["name", (d) => !!d.name.trim(), "Write your pet’s name."],
    [
      "breed",
      (d) => !!d.breed.trim(),
      "Write a breed, or tap “Mixed, or I’m not sure”.",
    ],
    ["species", (d) => !!d.species, "Choose dog or cat."],
    ["sex", (d) => !!d.sex, "Choose girl, boy or a pair."],
  ],
  [
    [
      "age",
      (d) =>
        d.age !== "" &&
        +d.age <= MAX_AGE_YEARS &&
        (+d.age > 0 || d.ageUnit === "months"),
      `Enter an age up to ${MAX_AGE_YEARS} years.`,
    ],
    [
      "weightKg",
      (d) => +d.weightKg >= 0.1 && +d.weightKg <= MAX_WEIGHT_KG,
      `Enter a weight up to ${MAX_WEIGHT_KG} kg.`,
    ],
  ],
  [],
  [
    ["story", (d) => !!d.story.trim(), "Write a sentence or two."],
    ["area", (d) => !!d.area, "Choose your area."],
  ],
];

export const LAST_STEP = RULES.length - 1;

/**
 * Finds the unanswered questions in some steps.
 * @param draft the listing so far
 * @param steps step numbers to check
 * @returns a message per unanswered field, in the order asked
 */
export function missingAnswers(
  draft: Draft,
  steps: readonly number[],
): DraftErrors {
  return Object.fromEntries(
    steps
      .flatMap((step) => RULES[step])
      .filter(([, answered]) => !answered(draft))
      .map(([field, , message]) => [field, message]),
  );
}

/** The step that asks for a field; the first one when none does. */
export const stepOf = (field: string) =>
  Math.max(
    0,
    RULES.findIndex((rules) => rules.some(([name]) => name === field)),
  );

/**
 * Packs the listing for the server: answers as JSON, then the photos.
 * @param draft a listing with every step answered
 */
export function listingFormData({ photos, ...answers }: Draft): FormData {
  const formData = new FormData();
  const size = answers.species
    ? sizeFor(answers.species, +answers.weightKg)
    : undefined;
  formData.set("answers", JSON.stringify({ ...answers, size }));
  photos.forEach(({ blob }) => formData.append("photos", blob, "photo.jpg"));
  return formData;
}
