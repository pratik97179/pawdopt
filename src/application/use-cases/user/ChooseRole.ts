import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { UserRole } from "@/domain/user/Role";
import type { Actor } from "../../Actor";
import type { UserRepository } from "../../ports/UserRepository";

export const CHOOSABLE_ROLES = ["adopter", "shelter_staff"] as const;
export type ChoosableRole = (typeof CHOOSABLE_ROLES)[number];

export const NAME_MAX_LENGTH = 80;
export const ROLE_ALREADY_SET = "Your role is already set.";

export type ChooseRoleInput = Readonly<{ role: string; name: string }>;

/**
 * Sets the signed-in user's role and name, once.
 * @param users user store
 * @param actor the signed-in user, or null
 * @param input chosen role and display name
 * @returns the role that was set, or UNAUTHENTICATED, VALIDATION, NOT_FOUND or CONFLICT
 */
export async function chooseRole(
  users: UserRepository,
  actor: Actor | null,
  input: ChooseRoleInput,
): Promise<Result<ChoosableRole>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
  }
  const role = CHOOSABLE_ROLES.find((r) => r === input.role);
  if (!role) {
    return err(
      domainError("VALIDATION", "Choose how you'll use Pawdopt.", {
        role: "Choose how you'll use Pawdopt.",
      }),
    );
  }
  const name = input.name.trim();
  if (name.length === 0 || name.length > NAME_MAX_LENGTH) {
    const message =
      name.length === 0
        ? "Enter your name."
        : `Use ${NAME_MAX_LENGTH} characters or fewer.`;
    return err(domainError("VALIDATION", message, { name: message }));
  }

  const user = await users.findById(actor.userId);
  if (!user)
    return err(domainError("NOT_FOUND", "We couldn't find your account."));
  if (user.role !== null) return err(domainError("CONFLICT", ROLE_ALREADY_SET));

  const assigned = await users.assignRoleOnce(
    user.id,
    role satisfies UserRole,
    name,
  );
  return assigned ? ok(role) : err(domainError("CONFLICT", ROLE_ALREADY_SET));
}
