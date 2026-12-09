import { and, eq, gt, sql } from "drizzle-orm";
import type { DismissalRepository } from "@/application/ports/DismissalRepository";
import type { Database } from "../connection";
import { dismissals, pets } from "../schema";

export class DrizzleDismissalRepository implements DismissalRepository {
  constructor(private readonly db: Database) {}

  async dismiss(userId: string, petId: string, until: Date) {
    const [pet] = await this.db
      .select({ id: pets.id })
      .from(pets)
      .where(eq(pets.id, petId))
      .limit(1);
    if (!pet) return false;
    await this.db
      .insert(dismissals)
      .values({ userId, petId, until })
      .onConflictDoUpdate({
        target: [dismissals.userId, dismissals.petId],
        set: { until, updatedAt: sql`now()` },
      });
    return true;
  }

  async activePetIds(userId: string, now: Date) {
    const rows = await this.db
      .select({ petId: dismissals.petId })
      .from(dismissals)
      .where(and(eq(dismissals.userId, userId), gt(dismissals.until, now)));
    return rows.map((row) => row.petId);
  }
}
