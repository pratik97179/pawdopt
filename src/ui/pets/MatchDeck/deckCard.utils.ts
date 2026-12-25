import type { PetCardData } from "@/ui/pets/petCard";

export type DeckCardData = PetCardData & Readonly<{ announce: string }>;

/** Degrees each card of the pile hangs at, the top one first. */
export const PILE_TURNS = [-0.6, 1.1, -1.9] as const;

/**
 * Compact distance for tight spaces.
 * @param distanceKm distance in kilometres
 * @returns "<1 km" or the whole kilometres, such as "3 km"
 */
export function shortDistance(distanceKm: number): string {
  return distanceKm < 1 ? "<1 km" : `${Math.round(distanceKm)} km`;
}

/**
 * Formats an age in months as months under a year, whole years after.
 * @param months age in months
 * @returns text such as "8 months" or "2 years"
 */
export function ageLabel(months: number): string {
  if (months < 12) return months === 1 ? "1 month" : `${months} months`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year" : `${years} years`;
}

/**
 * Spoken description of a pet for the live region.
 * @param name pet name
 * @param breed breed label
 * @param ageMonths age in months, or null when unknown
 * @returns text such as "Biscuit, beagle, 2 years"
 */
export function cardAnnouncement(
  name: string,
  breed: string,
  ageMonths: number | null,
): string {
  const parts = [name, breed.toLowerCase()];
  if (ageMonths !== null) parts.push(ageLabel(ageMonths));
  return parts.join(", ");
}
