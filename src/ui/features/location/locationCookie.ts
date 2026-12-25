import type { SearchLocation } from "@/domain/matching/criteria";
import { locationSchema } from "@/application/dto/matchAnswers";

export const LOCATION_COOKIE = "pd_location";
export const LOCATION_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Serialises the viewer's location for the location cookie. An empty location
 * is still written, so a cleared place stays cleared.
 * @param location the place and radius, both optional
 * @returns JSON string
 */
export function encodeLocation({ place, radiusKm }: SearchLocation): string {
  return JSON.stringify({ place, radiusKm });
}

/**
 * Reads the location cookie.
 * @param raw cookie value
 * @returns the location, or null when the cookie is absent or unreadable
 */
export function decodeLocation(raw: string | undefined): SearchLocation | null {
  if (!raw) return null;
  try {
    const parsed = locationSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
