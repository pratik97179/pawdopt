import type { UserRole } from "@/domain/user/Role";

export const PERMISSIONS = [
  "pet.read",
  "shelter.read",
  "shortlist.manage",
  "adopterProfile.manage",
  "application.create",
  "application.readOwn",
  "application.withdrawOwn",
  "visit.bookOwn",
  "thread.participate",
  "notification.readOwn",
  "account.manage",
  "shelter.manageOwn",
  "pet.manageOwnShelter",
  "application.readOwnShelter",
  "application.decideOwnShelter",
  "visitSlot.manageOwnShelter",
  "shelter.verify",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const GUEST: readonly Permission[] = ["pet.read", "shelter.read"];

const ADOPTER: readonly Permission[] = [
  ...GUEST,
  "shortlist.manage",
  "adopterProfile.manage",
  "application.create",
  "application.readOwn",
  "application.withdrawOwn",
  "visit.bookOwn",
  "thread.participate",
  "notification.readOwn",
  "account.manage",
];

const SHELTER_STAFF: readonly Permission[] = [
  ...GUEST,
  "shelter.manageOwn",
  "pet.manageOwnShelter",
  "application.readOwnShelter",
  "application.decideOwnShelter",
  "visitSlot.manageOwnShelter",
  "thread.participate",
  "notification.readOwn",
  "account.manage",
];

const ADMIN: readonly Permission[] = [...GUEST, "shelter.verify"];

export const ROLE_PERMISSIONS: Readonly<
  Record<UserRole | "guest", readonly Permission[]>
> = {
  guest: GUEST,
  adopter: ADOPTER,
  shelter_staff: SHELTER_STAFF,
  admin: ADMIN,
};

/**
 * Whether a permission is limited to resources the actor owns.
 * @param permission the permission to test
 * @returns true for the "Own" and "OwnShelter" permissions
 */
export function isOwnedPermission(permission: Permission): boolean {
  return permission.endsWith("Own") || permission.endsWith("OwnShelter");
}
