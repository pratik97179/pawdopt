import { eq } from "drizzle-orm";
import type { AdopterProfileRepository } from "@/application/ports/AdopterProfileRepository";
import type { MatchSelection } from "@/domain/matching/criteria";
import type { Database } from "../connection";
import { adopterProfiles, users } from "../schema";

export class DrizzleAdopterProfileRepository implements AdopterProfileRepository {
  constructor(private readonly db: Database) {}

  async findCriteria(userId: string): Promise<unknown> {
    const [row] = await this.db
      .select({
        criteria: adopterProfiles.matchCriteria,
        localityId: users.localityId,
      })
      .from(users)
      .leftJoin(adopterProfiles, eq(adopterProfiles.userId, users.id))
      .where(eq(users.id, userId))
      .limit(1);
    if (!row?.criteria) return null;
    return { ...row.criteria, localityId: row.localityId ?? undefined };
  }

  async saveCriteria(userId: string, selection: MatchSelection): Promise<void> {
    const { localityId, ...criteria } = selection;
    await this.db
      .insert(adopterProfiles)
      .values({ userId, matchCriteria: criteria })
      .onConflictDoUpdate({
        target: adopterProfiles.userId,
        set: { matchCriteria: criteria, updatedAt: new Date() },
      });
    if (localityId) {
      await this.db
        .update(users)
        .set({ localityId })
        .where(eq(users.id, userId));
    }
  }
}
