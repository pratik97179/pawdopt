import { CITY, type Place } from "@/domain/matching/criteria";

/**
 * Where the match count looks, for the line after the count.
 * @param place the chosen place, or null for the default
 * @param radiusKm the chosen radius
 * @returns "within 10 km", "in Indiranagar" or "around Rohini"
 */
export function countScope(place: Place | null, radiusKm: number): string {
  if (!place) return `around ${CITY.name}`;
  return radiusKm === 0 ? `in ${place.name}` : `within ${radiusKm} km`;
}
