import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import { parseBio } from "@/domain/user/Bio";
import { parseMemberName } from "@/domain/user/MemberName";
import type { Actor } from "../../Actor";
import type { AreaRepository } from "../../ports/AreaRepository";
import type { ProfileDetails, UserRepository } from "../../ports/UserRepository";

type Deps = Readonly<{ users: UserRepository; areas: AreaRepository }>;

/**
 * Changes what the signed-in user's profile says about them.
 * @param deps user store and the areas they can choose from
 * @param actor the signed-in user, or null
 * @param input name, foster tag, bio and area
 * @returns the saved details, or UNAUTHENTICATED, VALIDATION or NOT_FOUND
 */
export async function updateMemberDetails(
  { users, areas }: Deps,
  actor: Actor | null,
  input: ProfileDetails,
): Promise<Result<ProfileDetails>> {
  if (!actor) {
    return err(domainError("UNAUTHENTICATED", "Sign in to continue."));
  }
  const name = parseMemberName(input.name);
  if (!name.ok) return name;
  const bio = parseBio(input.bio);
  if (!bio.ok) return bio;

  const { areaId, isFoster } = input;
  if (areaId && !(await areas.all()).some((area) => area.id === areaId)) {
    const message = "Choose an area from the list.";
    return err(domainError("VALIDATION", message, { areaId: message }));
  }

  const details = { name: name.value, bio: bio.value, areaId, isFoster };
  const saved = await users.updateDetails(actor.userId, details);
  return saved
    ? ok(details)
    : err(domainError("NOT_FOUND", "We couldn't find your account."));
}
