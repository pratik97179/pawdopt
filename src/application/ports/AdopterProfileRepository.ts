import type { MatchSelection } from "@/domain/matching/criteria";

export interface AdopterProfileRepository {
  /** Reads the stored answers, radius and locality; null when none saved. */
  findCriteria(userId: string): Promise<unknown>;
  /**
   * Stores the answers and radius on the profile (created when missing) and
   * the locality on the user.
   */
  saveCriteria(userId: string, selection: MatchSelection): Promise<void>;
}
