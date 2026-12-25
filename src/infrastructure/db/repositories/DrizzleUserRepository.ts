import { and, eq, isNull } from "drizzle-orm";
import type {
  MemberDetails,
  MemberProfile,
  ProfileDetails,
  UserRecord,
  UserRepository,
} from "@/application/ports/UserRepository";
import type { Database } from "../connection";
import { users } from "../schema";

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<UserRecord | null> {
    const [row] = await this.db
      .select({
        id: users.id,
        name: users.name,
        role: users.role,
        isFoster: users.isFoster,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  }

  async joinOnce(id: string, details: MemberDetails): Promise<boolean> {
    const updated = await this.db
      .update(users)
      .set({ ...details, role: "member", updatedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.role)))
      .returning({ id: users.id });
    return updated.length === 1;
  }

  async findProfile(id: string): Promise<MemberProfile | null> {
    const [row] = await this.db
      .select({
        name: users.name,
        isFoster: users.isFoster,
        bio: users.bio,
        areaId: users.localityId,
        photoKey: users.photoKey,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  }

  async setPhoto(id: string, photoKey: string | null): Promise<void> {
    await this.db
      .update(users)
      .set({ photoKey, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  async updateDetails(id: string, details: ProfileDetails): Promise<boolean> {
    const { name, isFoster, bio, areaId } = details;
    const updated = await this.db
      .update(users)
      .set({ name, isFoster, bio, localityId: areaId, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id });
    return updated.length === 1;
  }
}
