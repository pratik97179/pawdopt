export const SPECIES = ["dog", "cat"] as const;
/** "mixed" is a litter listed together with both sexes in it. */
export const PET_SEXES = ["male", "female", "mixed"] as const;
export const PET_SIZES = ["small", "medium", "large"] as const;
export const COMPATIBILITIES = ["yes", "no", "unknown"] as const;
export const GROOMING_LEVELS = ["low", "weekly", "high"] as const;
export const PET_STATUSES = [
  "draft",
  "available",
  "reserved",
  "adopted",
  "archived",
] as const;

export type PetStatus = (typeof PET_STATUSES)[number];
export type Species = (typeof SPECIES)[number];
export type PetSex = (typeof PET_SEXES)[number];
export type PetSize = (typeof PET_SIZES)[number];
export type Compatibility = (typeof COMPATIBILITIES)[number];
export type GroomingLevel = (typeof GROOMING_LEVELS)[number];
