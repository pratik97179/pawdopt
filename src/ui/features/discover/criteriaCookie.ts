import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { matchAnswersSchema } from "@/application/dto/matchAnswers";

export const CRITERIA_COOKIE = "pd_criteria";
export const CRITERIA_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Serialises the sentence answers for the guest cookie.
 * @param answers validated answers
 * @returns a JSON string with the three answers only
 */
export function encodeCriteria(answers: CriteriaAnswers): string {
  const { home, household, away } = answers;
  return JSON.stringify({ home, household, away });
}

/**
 * Reads the guest cookie back into answers.
 * @param raw cookie value, if any
 * @returns the answers, or null when absent, malformed or out of range
 */
export function decodeCriteria(
  raw: string | undefined,
): CriteriaAnswers | null {
  if (!raw) return null;
  try {
    const parsed = matchAnswersSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
