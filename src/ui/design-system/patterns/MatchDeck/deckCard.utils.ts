export type DeckCardData = Readonly<{
  id: string;
  name: string;
  detail: string;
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
  parts.push(
    distanceKm < 1 ? "under 1 km away" : `${Math.round(distanceKm)} km away`,
  );
  return parts.join(", ");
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
