import type { MatchSelection } from "@/domain/matching/criteria";
import { matchAnswersSchema } from "@/application/dto/matchAnswers";

export const CRITERIA_COOKIE = "pd_criteria";
export const CRITERIA_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Serialises the selection for the guest cookie.
 * @param selection validated answers with optional area and radius
 * @returns a JSON string with only the known fields
 */
export function encodeCriteria(selection: MatchSelection): string {
  const { home, household, away, localityId, radiusKm } = selection;
  return JSON.stringify({ home, household, away, localityId, radiusKm });
}

/**
 * Reads the guest cookie back into a selection.
 * @param raw cookie value, if any
 * @returns the selection, or null when absent, malformed or out of range
 */
export function decodeCriteria(raw: string | undefined): MatchSelection | null {
  if (!raw) return null;
  try {
    const parsed = matchAnswersSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
