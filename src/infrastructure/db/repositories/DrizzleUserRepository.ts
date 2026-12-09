import { and, eq, isNull } from "drizzle-orm";
import type {
  UserRecord,
  UserRepository,
} from "@/application/ports/UserRepository";
import type { UserRole } from "@/domain/user/Role";
import type { Database } from "../connection";
import { users } from "../schema";

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<UserRecord | null> {
    const [row] = await this.db
      .select({ id: users.id, name: users.name, role: users.role })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  }

  async assignRoleOnce(
    id: string,
    role: UserRole,
    name: string,
  ): Promise<boolean> {
    const updated = await this.db
      .update(users)
      .set({ role, name, updatedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.role)))
      .returning({ id: users.id });
    return updated.length === 1;
  }
}
