import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import type { UserRepository } from "../../ports/UserRepository";

export const NAME_MAX_LENGTH = 80;
export const ALREADY_WELCOMED = "Your account is already set up.";

export type CompleteWelcomeInput = Readonly<{
  name: string;
  isFoster: boolean;
}>;

/**
 * Makes the signed-in user a member with a name and foster tag, once.
 * @param users user store
 * @param actor the signed-in user, or null
 * @param input display name and whether they foster pets
 * @returns nothing, or UNAUTHENTICATED, VALIDATION, NOT_FOUND or CONFLICT
 */
export async function completeWelcome(
  users: UserRepository,
  actor: Actor | null,
  input: CompleteWelcomeInput,
): Promise<Result<void>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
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
  if (user.role !== null) return err(domainError("CONFLICT", ALREADY_WELCOMED));

  const joined = await users.joinOnce(user.id, {
    name,
    isFoster: input.isFoster,
  });
  return joined
    ? ok(undefined)
    : err(domainError("CONFLICT", ALREADY_WELCOMED));
}
