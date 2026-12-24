import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import { parseMemberName } from "@/domain/user/MemberName";
import type { Actor } from "../../Actor";
import type { MemberDetails, UserRepository } from "../../ports/UserRepository";

/**
 * Changes the signed-in user's own name and foster tag.
 * @param users user store
 * @param actor the signed-in user, or null
 * @param input display name and whether they foster pets
 * @returns the saved details, or UNAUTHENTICATED, VALIDATION or NOT_FOUND
 */
export async function updateMemberDetails(
  users: UserRepository,
  actor: Actor | null,
  input: MemberDetails,
): Promise<Result<MemberDetails>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
  }
  const name = parseMemberName(input.name);
  if (!name.ok) return name;

  const details = { name: name.value, isFoster: input.isFoster };
  const saved = await users.updateDetails(actor.userId, details);
  return saved
    ? ok(details)
    : err(domainError("NOT_FOUND", "We couldn't find your account."));
}
