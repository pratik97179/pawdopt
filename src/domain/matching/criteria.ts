import type { GeoPoint } from "../geo/haversine";

export const HOME_KINDS = ["flat", "house"] as const;
export const HOUSEHOLDS = ["adults", "kids", "cat", "dog"] as const;
export const AWAY_SPANS = ["few_hours", "most_of_day"] as const;

export type HomeKind = (typeof HOME_KINDS)[number];
export type Household = (typeof HOUSEHOLDS)[number];
export type AwaySpan = (typeof AWAY_SPANS)[number];

export const RADIUS_OPTIONS_KM = [5, 10, 25] as const;
export const DEFAULT_RADIUS_KM = 10;
export const DEFAULT_LOCALITY_NAME = "Indiranagar";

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

export type MatchSelection = CriteriaAnswers &
  Readonly<{ localityId?: string; radiusKm?: number }>;

export const DEFAULT_ANSWERS: CriteriaAnswers = {
  home: "flat",
  household: "adults",
  away: "few_hours",
};
