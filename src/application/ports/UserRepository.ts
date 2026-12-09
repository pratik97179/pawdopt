import type { UserRole } from "@/domain/user/Role";

export type UserRecord = Readonly<{
  id: string;
  name: string | null;
  role: UserRole | null;
}>;

export interface UserRepository {
  /** Finds a user by id; null when none exists. */
  findById(id: string): Promise<UserRecord | null>;
  /**
   * Sets role and name only while the role is still unset.
   * @returns false when the role had already been set
   */
  assignRoleOnce(id: string, role: UserRole, name: string): Promise<boolean>;
}
