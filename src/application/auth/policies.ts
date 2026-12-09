import type { Actor } from "../Actor";
import {
  isOwnedPermission,
  ROLE_PERMISSIONS,
  type Permission,
} from "./permissions";

/** The thing being acted on; `isOwnedBy` answers the ownership question for "Own" permissions. */
export type PolicyResource = Readonly<{
  isOwnedBy?: (actor: Actor) => boolean;
}>;

/**
 * Decides whether an actor may use a permission.
 * @param actor the signed-in user, or null for a guest
 * @param permission what they want to do
 * @param resource the target; when given, "Own" permissions also need `isOwnedBy` to accept the actor
 * @returns true when allowed
 */
export function can(
  actor: Actor | null,
  permission: Permission,
  resource?: PolicyResource,
): boolean {
  const key = actor?.role ?? "guest";
  if (!ROLE_PERMISSIONS[key].includes(permission)) return false;
  if (!resource || !isOwnedPermission(permission)) return true;
  return actor !== null && resource.isOwnedBy?.(actor) === true;
}
