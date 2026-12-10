import { CITY, type Place } from "@/domain/matching/criteria";

/**
 * Where the match count looks, for the line after the count.
 * @param place the chosen place, or null for the whole city
 * @param radiusKm the chosen radius
 * @returns "within 10 km", "in Indiranagar" or "across Bengaluru"
 */
export function countScope(place: Place | null, radiusKm: number): string {
  if (!place) return `across ${CITY.name}`;
  return radiusKm === 0 ? `in ${place.name}` : `within ${radiusKm} km`;
}
