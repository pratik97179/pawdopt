import type { CriteriaAnswers } from "@/domain/matching/criteria";

export interface AdopterProfileRepository {
  /** Reads the stored sentence answers; null when no profile or none saved. */
  findCriteria(userId: string): Promise<unknown>;
  /** Stores the sentence answers, creating the profile row when missing. */
  saveCriteria(userId: string, answers: CriteriaAnswers): Promise<void>;
}
