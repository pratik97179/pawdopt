import type { UserRole } from "@/domain/user/Role";

export type UserRecord = Readonly<{
  id: string;
  name: string | null;
  role: UserRole | null;
  isFoster: boolean;
}>;

export type MemberDetails = Readonly<{ name: string; isFoster: boolean }>;

/** What a member can change about their profile. */
export type ProfileDetails = MemberDetails &
  Readonly<{ bio: string; areaId: string | null }>;

export type MemberProfile = Readonly<{
  name: string | null;
  isFoster: boolean;
  bio: string;
  areaId: string | null;
  photoKey: string | null;
}>;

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
  updateDetails(id: string, details: ProfileDetails): Promise<boolean>;
  /** Finds what a user's profile holds; null when no such user exists. */
  findProfile(id: string): Promise<MemberProfile | null>;
  /** Points a user at an uploaded photo, or at none. */
  setPhoto(id: string, photoKey: string | null): Promise<void>;
}
