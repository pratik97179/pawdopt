import type { MatchCriteria } from "./criteria";
import type { MatchablePet } from "./MatchablePet";

export const ALONE_HOURS_FEW = 3;
export const ALONE_HOURS_MOST_OF_DAY = 7;

export type Specification = Readonly<{
  id: "household" | "flat" | "alone" | "distance";
  isSatisfiedBy: (pet: MatchablePet) => boolean;
}>;

/**
 * Builds one specification per hard constraint the criteria impose.
 * Only an explicit "yes" or true satisfies a trait, so unknown never passes.
 * @param criteria the adopter's home description
 * @returns the specifications a pet must all satisfy
 */
export function hardConstraints(
  criteria: MatchCriteria,
): readonly Specification[] {
  const specs: Specification[] = [];
  if (criteria.home === "flat") {
    specs.push({ id: "flat", isSatisfiedBy: (pet) => pet.flatFriendly });
  }
  if (criteria.household === "kids") {
    specs.push({
      id: "household",
      isSatisfiedBy: (pet) => pet.goodWithKids === "yes",
    });
  }
  if (criteria.household === "cat") {
    specs.push({
      id: "household",
      isSatisfiedBy: (pet) => pet.goodWithCats === "yes",
    });
  }
  if (criteria.household === "dog") {
    specs.push({
      id: "household",
      isSatisfiedBy: (pet) => pet.goodWithDogs === "yes",
    });
  }
  const minHours =
    criteria.away === "most_of_day" ? ALONE_HOURS_MOST_OF_DAY : ALONE_HOURS_FEW;
  specs.push({
    id: "alone",
    isSatisfiedBy: (pet) => pet.maxAloneHours >= minHours,
  });
  specs.push({
    id: "distance",
    isSatisfiedBy: (pet) => pet.distanceKm <= criteria.radiusKm,
  });
  return specs;
}

/**
 * Tells whether a pet meets every hard constraint.
 * @param pet pet traits with distance
 * @param criteria the adopter's home description
 * @returns true when the pet is a match
 */
export function isMatch(pet: MatchablePet, criteria: MatchCriteria): boolean {
  return hardConstraints(criteria).every((spec) => spec.isSatisfiedBy(pet));
}
