import type { MatchCriteria } from "./criteria";
import type { MatchablePet } from "./MatchablePet";

export const MAX_REASONS = 3;

export const REASON_COPY = {
  kids: "Good with kids",
  cat: "Good with cats",
  dog: "Good with other dogs",
  flat: "Settles in flats",
  alone: (hours: number) => `Fine alone for ${hours} hours`,
  nearby: (km: number) => `${km} km away`,
} as const;

/**
 * Phrases the strongest satisfied constraints, household first, then home, time alone and distance.
 * @param pet a pet that already matches the criteria
 * @param criteria the adopter's home description
 * @returns up to three reasons from the fixed copy table
 */
export function reasons(
  pet: MatchablePet,
  criteria: MatchCriteria,
): readonly string[] {
  const list: string[] = [];
  if (criteria.household !== "adults") {
    list.push(REASON_COPY[criteria.household]);
  }
  if (criteria.home === "flat") list.push(REASON_COPY.flat);
  list.push(REASON_COPY.alone(pet.maxAloneHours));
  list.push(REASON_COPY.nearby(Math.max(1, Math.round(pet.distanceKm))));
  return list.slice(0, MAX_REASONS);
}
