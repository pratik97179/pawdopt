import { REASON_COPY } from "@/domain/matching/reasons";
import type { IconName } from "@/ui/system/primitives/Icon/names";

export type DeckCardData = Readonly<{
  id: string;
  name: string;
  announce: string;
  about: string;
  detail: string;
  distance: string;
  reasons: readonly string[];
  waitingDays: number;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

export const WAITING_PILL_DAYS = 30;
export const MAX_FIT_REASONS = 3;

/**
 * Describes a pet by breed and age, comma separated.
 * @param breed breed label
 * @param ageMonths age in months, or null when unknown
 * @returns text such as "Beagle, 2 years"
 */
export function cardAbout(breed: string, ageMonths: number | null): string {
  return ageMonths === null ? breed : `${breed}, ${ageLabel(ageMonths)}`;
}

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
  return `${cardAbout(breed, ageMonths)}, ${distanceLabel(distanceKm)}`;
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

const FIXED_REASON_ICONS: Record<string, IconName> = {
  [REASON_COPY.kids]: "kids",
  [REASON_COPY.cat]: "cat",
  [REASON_COPY.dog]: "dog",
  [REASON_COPY.flat]: "flat",
};
const ALONE_PREFIX = REASON_COPY.alone(0).replace(/\d.*$/, "");
const NEARBY_SUFFIX = REASON_COPY.nearby(0).replace(/^\d+/, "");

/**
 * Picks the icon for a fit reason, or null for the distance reason, which the
 * card already shows beside the name.
 * @param reason one reason from the matching copy table
 * @returns icon name, or null when the reason should not be shown on the card
 */
export function reasonIcon(reason: string): IconName | null {
  if (reason.endsWith(NEARBY_SUFFIX)) return null;
  if (reason.startsWith(ALONE_PREFIX)) return "clock";
  return FIXED_REASON_ICONS[reason] ?? "check";
}

/**
 * Pairs a pet's top fit reasons with their icons.
 * @param pet card content
 * @returns up to {@link MAX_FIT_REASONS} reasons, leaving out any without an icon
 */
export function fitTiles(pet: DeckCardData) {
  return pet.reasons.slice(0, MAX_FIT_REASONS).flatMap((reason) => {
    const icon = reasonIcon(reason);
    return icon ? [{ reason, icon }] : [];
  });
}
