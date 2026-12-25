import type { AdopterProfileRepository } from "@/application/ports/AdopterProfileRepository";
import type { CriteriaAnswers } from "@/domain/matching/criteria";

export class InMemoryAdopterProfiles implements AdopterProfileRepository {
  readonly saved = new Map<string, unknown>();

  async findCriteria(userId: string): Promise<unknown> {
    return this.saved.get(userId) ?? null;
  }

  async saveCriteria(userId: string, answers: CriteriaAnswers): Promise<void> {
    this.saved.set(userId, answers);
  }
}
