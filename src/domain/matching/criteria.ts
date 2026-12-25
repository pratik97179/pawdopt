import type { GeoPoint } from "../geo/haversine";

export const HOME_KINDS = ["flat", "house"] as const;
export const HOUSEHOLDS = ["adults", "kids", "cat", "dog"] as const;
export const AWAY_SPANS = ["few_hours", "most_of_day"] as const;

export type HomeKind = (typeof HOME_KINDS)[number];
export type Household = (typeof HOUSEHOLDS)[number];
export type AwaySpan = (typeof AWAY_SPANS)[number];

export const MAX_RADIUS_KM = 30;
export const DEFAULT_RADIUS_KM = 10;
/** Radii the "widen" suggestion steps through. */
export const RADIUS_STEPS_KM = [5, 10, 25, MAX_RADIUS_KM] as const;
/** A radius of 0 means "this area only", which still reaches its own streets. */
const AREA_ONLY_KM = 1;

/** A named point the adopter searches from, such as their area. */
export type Place = Readonly<{ name: string; lat: number; lng: number }>;

/** Where searches start when the adopter has not chosen a place. */
export const CITY: Place = { name: "Rohini", lat: 28.7162, lng: 77.1183 };

export type MatchCriteria = Readonly<{
  home: HomeKind;
  household: Household;
  away: AwaySpan;
  origin: GeoPoint;
  radiusKm: number;
}>;

export type CriteriaAnswers = Pick<
  MatchCriteria,
  "home" | "household" | "away"
>;

/** Where the viewer looks from: one place and radius shared by every page. */
export type SearchLocation = Readonly<{ place?: Place; radiusKm?: number }>;

export type MatchSelection = CriteriaAnswers & SearchLocation;

/** What the viewer has saved: their sentence answers, if any, and their location. */
export type SavedSearch = SearchLocation &
  Readonly<{ answers: CriteriaAnswers | null }>;

export const NOTHING_SAVED: SavedSearch = { answers: null };

export const DEFAULT_ANSWERS: CriteriaAnswers = {
  home: "flat",
  household: "adults",
  away: "few_hours",
};

/**
 * The radius to filter by for a radius the adopter chose.
 * @param shownKm chosen radius, 0 meaning "this area only"
 * @returns kilometres, never 0
 */
export function filterRadiusKm(shownKm: number): number {
  return Math.max(shownKm, AREA_ONLY_KM);
}

/**
 * The circle a selection searches: around the chosen place at its radius,
 * or widely around the default place when none is chosen.
 * @param selection the place and radius, both optional
 * @returns origin, the radius to filter by, and the radius to show
 */
export function searchArea(
  selection: Pick<MatchSelection, "place" | "radiusKm">,
): Readonly<{ origin: GeoPoint; radiusKm: number; shownKm: number }> {
  if (!selection.place) {
    return { origin: CITY, radiusKm: MAX_RADIUS_KM, shownKm: MAX_RADIUS_KM };
  }
  const shownKm = selection.radiusKm ?? DEFAULT_RADIUS_KM;
  return {
    origin: selection.place,
    radiusKm: filterRadiusKm(shownKm),
    shownKm,
  };
}
