import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import { parseMemberName } from "@/domain/user/MemberName";
import type { Actor } from "../../Actor";
import type { UserRepository } from "../../ports/UserRepository";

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
  const name = parseMemberName(input.name);
  if (!name.ok) return name;

  const user = await users.findById(actor.userId);
  if (!user)
    return err(domainError("NOT_FOUND", "We couldn't find your account."));
  if (user.role !== null) return err(domainError("CONFLICT", ALREADY_WELCOMED));

  const joined = await users.joinOnce(user.id, {
    name: name.value,
    isFoster: input.isFoster,
  });
  return joined
    ? ok(undefined)
    : err(domainError("CONFLICT", ALREADY_WELCOMED));
}
