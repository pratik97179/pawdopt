import type { MatchSelection } from "@/domain/matching/criteria";

/**
 * Link to the pet list that carries the current criteria as query params.
 * @param selection answers, area and radius
 * @returns "/pets?home=…&household=…&away=…" plus area and radius when set
 */
export function browseHref(selection: MatchSelection): string {
  const params = new URLSearchParams({
    home: selection.home,
    household: selection.household,
    away: selection.away,
  });
  if (selection.localityId) params.set("locality", selection.localityId);
  if (selection.radiusKm) params.set("radius", String(selection.radiusKm));
  return `/pets?${params}`;
}
