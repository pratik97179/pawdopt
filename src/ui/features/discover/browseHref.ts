import type { MatchSelection } from "@/domain/matching/criteria";

/**
 * Link to the pet list that carries the current criteria as query params.
 * @param selection answers, place and radius
 * @returns "/pets?home=…&household=…&away=…" plus place and radius when a place is set
 */
export function browseHref(selection: MatchSelection): string {
  const params = new URLSearchParams({
    home: selection.home,
    household: selection.household,
    away: selection.away,
  });
  const { place, radiusKm } = selection;
  if (place) {
    params.set("near", place.name);
    params.set("lat", String(place.lat));
    params.set("lng", String(place.lng));
    if (radiusKm !== undefined) params.set("radius", String(radiusKm));
  }
  return `/pets?${params}`;
}
