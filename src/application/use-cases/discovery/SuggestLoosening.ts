import type { MatchSelection } from "@/domain/matching/criteria";
import { loosest, type Loosening } from "@/domain/matching/loosen";
import { getMatches, type Viewer } from "./GetMatches";

type Deps = Parameters<typeof getMatches>[0];

/**
 * Finds the single loosest change that would give the adopter matches.
 * @param deps stores GetMatches reads
 * @param selection the answers that matched nothing
 * @param viewer dismissals to leave out when counting
 * @returns the suggestion, or null when no one change helps
 */
export function suggestLoosening(
  deps: Deps,
  selection: MatchSelection,
  viewer: Viewer = {},
): Promise<Loosening | null> {
  return loosest(selection, async (candidate) => {
    const result = await getMatches(
      deps,
      { criteria: candidate, limit: 1 },
      viewer,
    );
    return result.ok ? result.value.total : 0;
  });
}
