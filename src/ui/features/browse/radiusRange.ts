import { MAX_RADIUS_KM } from "@/domain/matching/criteria";

/** Settings shared by every search-radius tape: 0 to 30 km in whole kilometres. */
export const radiusRange = {
  label: "Distance",
  max: MAX_RADIUS_KM,
  marks: [5, 10, 15, 20, 25, 30],
  format: (km: number) => `${km} km`,
} as const;
