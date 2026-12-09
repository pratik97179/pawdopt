export type DeckCardData = Readonly<{
  id: string;
  name: string;
  announce: string;
  detail: string;
  distance: string;
  reasons: readonly string[];
  waitingDays: number;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

export const WAITING_PILL_DAYS = 30;
export const MAX_FIT_REASONS = 3;

/**
 * Describes a pet in one line: breed, age and distance, comma separated.
 * @param breed breed label
 * @param ageMonths age in months, or null when unknown
 * @param distanceKm distance from the chosen area
 * @returns text such as "Beagle, 2 years, 3 km away"
 */
export function cardDetail(
  breed: string,
  ageMonths: number | null,
  distanceKm: number,
): string {
  const parts = [breed];
  if (ageMonths !== null) parts.push(ageLabel(ageMonths));
  parts.push(distanceLabel(distanceKm));
  return parts.join(", ");
}

/**
 * Describes how far a pet is from the chosen area.
 * @param distanceKm distance in kilometres
 * @returns text such as "3 km away" or "under 1 km away"
 */
export function distanceLabel(distanceKm: number): string {
  return distanceKm < 1
    ? "under 1 km away"
    : `${Math.round(distanceKm)} km away`;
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
