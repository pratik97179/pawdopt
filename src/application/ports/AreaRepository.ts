import type { GeoPoint } from "@/domain/geo/haversine";

export type Area = Readonly<{ id: string; name: string }>;

/** A neighbourhood and where it is, as picked on a map. */
export type AreaPoint = GeoPoint & Readonly<{ name: string; city: string }>;

export interface AreaRepository {
  /** Every neighbourhood a member can pick, by name. */
  all(): Promise<readonly Area[]>;
  /** Where one neighbourhood is; null when there is none. */
  find(id: string): Promise<AreaPoint | null>;
  /**
   * Finds the neighbourhood a point names, adding it the first time it is used.
   * @returns the neighbourhood's id
   */
  resolve(point: AreaPoint): Promise<string>;
}
