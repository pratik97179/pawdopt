import { cookies } from "next/headers";
import type { Actor } from "@/application/Actor";
import type { MatchSelection } from "@/domain/matching/criteria";
import { getMatches, suggestLoosening } from "@/composition/discovery";
import {
  DISMISSED_COOKIE,
  decodeDismissed,
} from "@/ui/features/discover/dismissedCookie";
import type { CriteriaResult } from "@/ui/features/discover/criteriaResult";
import { DECK_SIZE, toMatchSummary } from "@/ui/features/discover/matchSummary";

/**
 * Finds the deck for a selection, leaving out dismissed pets, and suggests a
 * loosening when nothing fits at all.
 * @param actor the signed-in user, or null
 * @param selection answers, area and radius
 * @returns the summary, or an error message
 */
export async function loadSummary(
  actor: Actor | null,
  selection: MatchSelection,
): Promise<CriteriaResult> {
  const viewer = {
    userId: actor?.role === "adopter" ? actor.userId : undefined,
    dismissedPetIds: decodeDismissed(
      (await cookies()).get(DISMISSED_COOKIE)?.value,
    ),
  };
  const matches = await getMatches(
    { criteria: selection, limit: DECK_SIZE },
    viewer,
  );
  if (!matches.ok) return { ok: false, message: matches.error.message };

  const nothingFits = matches.value.total === 0 && matches.value.hidden === 0;
  const loosen = nothingFits ? await suggestLoosening(selection, viewer) : null;
  return toMatchSummary(matches.value, loosen);
}
