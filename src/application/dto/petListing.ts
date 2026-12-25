import { z } from "zod";
import {
  COMPATIBILITIES,
  GROOMING_LEVELS,
  PET_SEXES,
  PET_SIZES,
  SPECIES,
} from "@/domain/pet/Pet";
import {
  BREED_MAX_LENGTH,
  MAX_AGE_YEARS,
  MAX_ALONE_HOURS,
  MAX_WEIGHT_KG,
  PET_NAME_MAX_LENGTH,
  STORY_MAX_LENGTH,
} from "@/domain/pet/listingLimits";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";

export const AGE_UNITS = ["months", "years"] as const;

const MONTHS_PER_YEAR = 12;
const MAX_AGE_MONTHS = MAX_AGE_YEARS * MONTHS_PER_YEAR;
const AREA_NAME_MAX_LENGTH = 60;

const areaName = z.string().trim().min(1).max(AREA_NAME_MAX_LENGTH);
const areaSchema = z.object(
  {
    name: areaName,
    city: areaName,
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  },
  { error: "Choose your area." },
);

/** Text typed into a number box: blank is missing, not zero. */
const typedNumber = (missing: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .transform(Number)
    .pipe(z.number({ error: "Use numbers only." }));

const listingSchema = z
  .object({
    species: z.enum(SPECIES, { error: "Choose dog or cat." }),
    name: z
      .string()
      .trim()
      .min(1, "Give your pet's name.")
      .max(PET_NAME_MAX_LENGTH, `Use ${PET_NAME_MAX_LENGTH} characters or fewer.`),
    breed: z
      .string()
      .trim()
      .min(1, "Give a breed, or write Indie or Mixed.")
      .max(BREED_MAX_LENGTH, `Use ${BREED_MAX_LENGTH} characters or fewer.`),
    sex: z.enum(PET_SEXES, { error: "Choose one." }),
    age: typedNumber("Give an age. A best guess is fine."),
    ageUnit: z.enum(AGE_UNITS),
    size: z.enum(PET_SIZES, { error: "Choose a size." }),
    weightKg: typedNumber("Give a weight. A best guess is fine.").pipe(
      z
        .number()
        .min(0.1, "Use a weight above 0.")
        .max(MAX_WEIGHT_KG, `Use ${MAX_WEIGHT_KG} kg or less.`),
    ),
    goodWithKids: z.enum(COMPATIBILITIES),
    goodWithCats: z.enum(COMPATIBILITIES),
    goodWithDogs: z.enum(COMPATIBILITIES),
    flatFriendly: z.boolean(),
    houseTrained: z.boolean(),
    maxAloneHours: z.number().int().min(0).max(MAX_ALONE_HOURS),
    energy: z.number().int().min(1).max(5),
    exerciseHours: z.number().min(0).max(3),
    grooming: z.enum(GROOMING_LEVELS),
    neutered: z.boolean(),
    vaccinated: z.boolean(),
    microchipped: z.boolean(),
    story: z
      .string()
      // Browsers count a line break as one character but may send two.
      .transform((text) => text.replace(/\r\n/g, "\n").trim())
      .pipe(
        z
          .string()
          .min(1, "Tell people a little about your pet.")
          .max(STORY_MAX_LENGTH, `Use ${STORY_MAX_LENGTH} characters or fewer.`),
      ),
    area: areaSchema,
  })
  .transform(({ age, ageUnit, weightKg, ...rest }) => ({
    ...rest,
    weightKg: Math.round(weightKg * 10) / 10,
    ageMonths: Math.round(ageUnit === "years" ? age * MONTHS_PER_YEAR : age),
  }))
  .refine(({ ageMonths }) => ageMonths >= 0 && ageMonths <= MAX_AGE_MONTHS, {
    path: ["age"],
    message: "Check the age.",
  });

/** A checked listing, ready to store. */
export type PetListing = z.output<typeof listingSchema>;

/**
 * Checks what a member entered about a pet they want to list.
 * @param input the form's answers, unvalidated
 * @returns the listing, or VALIDATION with the first message per field
 */
export function parsePetListing(input: unknown): Result<PetListing> {
  const parsed = listingSchema.safeParse(input);
  if (parsed.success) return ok(parsed.data);
  const fieldErrors: Record<string, string> = {};
  for (const { path, message } of parsed.error.issues) {
    fieldErrors[String(path[0])] ??= message;
  }
  return err(
    domainError("VALIDATION", "A few answers need another look.", fieldErrors),
  );
}
