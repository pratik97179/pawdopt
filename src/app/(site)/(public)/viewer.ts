import { cache } from "react";
import { cookies } from "next/headers";
import { getActor } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import type {
  MatchSelection,
  SavedSearch,
  SearchLocation,
} from "@/domain/matching/criteria";
import {
  CRITERIA_COOKIE,
  decodeCriteria,
} from "@/ui/features/discover/criteriaCookie";
import {
  LOCATION_COOKIE,
  LOCATION_COOKIE_MAX_AGE,
  decodeLocation,
  encodeLocation,
} from "@/ui/features/location/locationCookie";

/** The viewer's saved sentence answers: from their profile, else the guest cookie. */
export const viewerAnswers = cache(async (): Promise<MatchSelection | null> => {
  const [actor, store] = await Promise.all([getActor(), cookies()]);
  return (
    (await loadMatchCriteria(actor)) ??
    decodeCriteria(store.get(CRITERIA_COOKIE)?.value)
  );
});

/**
 * Where the viewer looks from, the one location every page shares. Read from
 * the location cookie; until that is first written, the place saved with the
 * sentence answers stands in, so nobody loses an area chosen before.
 */
export const viewerLocation = cache(async (): Promise<SearchLocation> => {
  const own = decodeLocation((await cookies()).get(LOCATION_COOKIE)?.value);
  if (own) return own;
  const saved = await viewerAnswers();
  return { place: saved?.place, radiusKm: saved?.radiusKm };
});

/**
 * The viewer's answers searched from their shared location.
 * @returns the answers with place and radius, or null when none are saved
 */
export async function viewerSelection(): Promise<MatchSelection | null> {
  const [answers, location] = await Promise.all([
    viewerAnswers(),
    viewerLocation(),
  ]);
  return answers && { ...answers, ...location };
}

/** The viewer's answers, if any, and their shared location, kept apart. */
export async function viewerSearch(): Promise<SavedSearch> {
  const [answers, location] = await Promise.all([
    viewerAnswers(),
    viewerLocation(),
  ]);
  return { answers, ...location };
}

/**
 * Remembers the viewer's location for every page. Call from a server action.
 * @param location the place and radius, both optional
 */
export async function rememberLocation(location: SearchLocation) {
  (await cookies()).set(LOCATION_COOKIE, encodeLocation(location), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: LOCATION_COOKIE_MAX_AGE,
  });
}
