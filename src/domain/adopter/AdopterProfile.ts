export const HOME_TYPES = ["flat", "house"] as const;
export const TENURES = ["own", "rent"] as const;
export const EXPERIENCE_LEVELS = [
  "first_time",
  "had_pets",
  "experienced",
] as const;

export type OtherPets = { cats: number; dogs: number; other: string };
