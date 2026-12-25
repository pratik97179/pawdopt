import type { MatchCriteria } from "./criteria";
import type { MatchablePet } from "./MatchablePet";

const SOFT_TRAIT_POINTS = 20;
const ENERGY_FIT_POINTS = 10;
const FLAT_MAX_ENERGY = 3;
const WAITING_DAYS_PER_POINT = 3;
const WAITING_POINTS_CAP = 15;

/** Compatibility traits the adopter did not ask for count as bonuses. */
function softTraits(pet: MatchablePet, criteria: MatchCriteria): number {
  const traits: [boolean, MatchCriteria["household"] | null][] = [
    [pet.goodWithKids === "yes", "kids"],
    [pet.goodWithCats === "yes", "cat"],
    [pet.goodWithDogs === "yes", "dog"],
  ];
  return traits.filter(([met, asked]) => met && asked !== criteria.household)
    .length;
}

/**
 * Scores how well a matching pet fits, from 0 to 100.
 * +20 per extra satisfied trait (unknown counts 0), +10 energy fit for flats,
 * -1 per km, plus up to 15 for long waits.
 * @param pet pet traits with distance
 * @param criteria the adopter's home description
 * @returns the rounded score
 */
export function score(pet: MatchablePet, criteria: MatchCriteria): number {
  const energyFit =
    criteria.home === "flat" && pet.energy <= FLAT_MAX_ENERGY
      ? ENERGY_FIT_POINTS
      : 0;
  const waiting = Math.min(
    pet.waitingDays / WAITING_DAYS_PER_POINT,
    WAITING_POINTS_CAP,
  );
  const raw =
    softTraits(pet, criteria) * SOFT_TRAIT_POINTS +
    energyFit -
    pet.distanceKm +
    waiting;
  return Math.max(0, Math.min(100, Math.round(raw)));
}
