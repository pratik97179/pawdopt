import type { UserRole } from "@/domain/user/Role";

export type UserRecord = Readonly<{
  id: string;
  name: string | null;
  role: UserRole | null;
  isFoster: boolean;
}>;

export type MemberDetails = Readonly<{ name: string; isFoster: boolean }>;

export interface UserRepository {
  /** Finds a user by id; null when none exists. */
  findById(id: string): Promise<UserRecord | null>;
  /**
   * Makes a user a member with these details, only while they have no role.
   * @returns false when the role had already been set
   */
  joinOnce(id: string, details: MemberDetails): Promise<boolean>;
  /**
   * Replaces a user's details.
   * @returns false when no such user exists
   */
  updateDetails(id: string, details: MemberDetails): Promise<boolean>;
}
