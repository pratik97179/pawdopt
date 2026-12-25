import { eq } from "drizzle-orm";
import type { AdopterProfileRepository } from "@/application/ports/AdopterProfileRepository";
import type { MatchSelection } from "@/domain/matching/criteria";
import type { Database } from "../connection";
import { adopterProfiles } from "../schema";

export class DrizzleAdopterProfileRepository implements AdopterProfileRepository {
  constructor(private readonly db: Database) {}

  async findCriteria(userId: string): Promise<unknown> {
    const [row] = await this.db
      .select({ criteria: adopterProfiles.matchCriteria })
      .from(adopterProfiles)
      .where(eq(adopterProfiles.userId, userId))
      .limit(1);
    return row?.criteria ?? null;
  }

  async saveCriteria(userId: string, selection: MatchSelection): Promise<void> {
    const { home, household, away, place, radiusKm } = selection;
    const criteria = { home, household, away, place, radiusKm };
    await this.db
      .insert(adopterProfiles)
      .values({ userId, matchCriteria: criteria })
      .onConflictDoUpdate({
        target: adopterProfiles.userId,
        set: { matchCriteria: criteria, updatedAt: new Date() },
      });
  }
}
