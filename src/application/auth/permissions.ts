import type { UserRole } from "@/domain/user/Role";

export const PERMISSIONS = [
  "pet.read",
  "shortlist.manage",
  "adopterProfile.manage",
  "application.create",
  "application.readOwn",
  "application.withdrawOwn",
  "visit.bookOwn",
  "pet.manageOwn",
  "application.readOwnPet",
  "application.decideOwnPet",
  "visitSlot.manageOwn",
  "thread.participate",
  "notification.readOwn",
  "account.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const GUEST: readonly Permission[] = ["pet.read"];

/** Every member can both adopt pets and list their own. */
const MEMBER: readonly Permission[] = PERMISSIONS;

export const ROLE_PERMISSIONS: Readonly<
  Record<UserRole | "guest", readonly Permission[]>
> = {
  guest: GUEST,
  member: MEMBER,
  admin: GUEST,
};

/**
 * Whether a permission is limited to resources the actor owns.
 * @param permission the permission to test
 * @returns true for the "Own" and "OwnPet" permissions
 */
export function isOwnedPermission(permission: Permission): boolean {
  return permission.endsWith("Own") || permission.endsWith("OwnPet");
}
