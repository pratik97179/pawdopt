import type { MatchSelection } from "@/domain/matching/criteria";

export interface AdopterProfileRepository {
  /** Reads the stored answers, place and radius; null when none saved. */
  findCriteria(userId: string): Promise<unknown>;
  /** Stores the answers, place and radius on the profile, creating it when missing. */
  saveCriteria(userId: string, selection: MatchSelection): Promise<void>;
}
