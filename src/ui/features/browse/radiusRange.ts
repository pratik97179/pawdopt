import { MAX_RADIUS_KM } from "@/domain/matching/criteria";

/** Range settings shared by every search-radius slider: 0 to 30 km in whole kilometres. */
export const radiusRange = {
  label: "Distance",
  min: 0,
  max: MAX_RADIUS_KM,
  step: 1,
  marks: [5, 10, 15, 20, 25],
  labels: [0, 15, MAX_RADIUS_KM],
  format: (km: number) => `${km} km`,
} as const;
