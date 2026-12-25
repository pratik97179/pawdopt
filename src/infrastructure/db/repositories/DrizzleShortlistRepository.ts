import { and, asc, eq } from "drizzle-orm";
import type { ShortlistRepository } from "@/application/ports/ShortlistRepository";
import type { Database } from "../connection";
import { pets, shortlistItems } from "../schema";

export class DrizzleShortlistRepository implements ShortlistRepository {
  constructor(private readonly db: Database) {}

  async add(userId: string, petId: string) {
    const [pet] = await this.db
      .select({ id: pets.id })
      .from(pets)
      .where(eq(pets.id, petId))
      .limit(1);
    if (!pet) return false;
    await this.db
      .insert(shortlistItems)
      .values({ userId, petId })
      .onConflictDoUpdate({
        target: [shortlistItems.userId, shortlistItems.petId],
        set: { createdAt: new Date() },
      });
    return true;
  }

  async remove(userId: string, petId: string) {
    await this.db
      .delete(shortlistItems)
      .where(
        and(eq(shortlistItems.userId, userId), eq(shortlistItems.petId, petId)),
      );
  }

  async petIds(userId: string) {
    const rows = await this.db
      .select({ petId: shortlistItems.petId })
      .from(shortlistItems)
      .where(eq(shortlistItems.userId, userId))
      .orderBy(asc(shortlistItems.createdAt), asc(shortlistItems.petId));
    return rows.map((row) => row.petId);
  }
}
