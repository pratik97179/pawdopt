export const AGE_BANDS = ["baby", "young", "adult", "senior"] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

const YOUNG_FROM_MONTHS = 12;
const ADULT_FROM_MONTHS = 36;
const SENIOR_FROM_MONTHS = 96;

/**
 * Places an age in one of the browse bands: under 1 year, 1–3, 3–8, 8 and over.
 * @param ageMonths age in months
 * @returns the band the age falls in
 */
export function ageBandOf(ageMonths: number): AgeBand {
  if (ageMonths < YOUNG_FROM_MONTHS) return "baby";
  if (ageMonths < ADULT_FROM_MONTHS) return "young";
  if (ageMonths < SENIOR_FROM_MONTHS) return "adult";
  return "senior";
}

/**
 * Reports whether a pet's age is inside a band; an unknown age is in none.
 * @param ageMonths age in months, or null when unknown
 * @param band the band to test
 */
export function isInAgeBand(ageMonths: number | null, band: AgeBand): boolean {
  return ageMonths !== null && ageBandOf(ageMonths) === band;
}
