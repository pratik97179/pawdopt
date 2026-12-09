import type { MatchSelection } from "@/domain/matching/criteria";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { matchAnswersSchema } from "../../dto/matchAnswers";
import type { AdopterProfileRepository } from "../../ports/AdopterProfileRepository";
import type { LocalityRepository } from "../../ports/LocalityRepository";

type Deps = Readonly<{
  profiles: AdopterProfileRepository;
  localities: LocalityRepository;
}>;

/**
 * Validates the sentence answers, radius and area and stores them on an
 * adopter's profile. Guests and other roles are validated only; the caller
 * keeps them in a cookie.
 * @param deps adopter profile and locality stores
 * @param actor the signed-in user, or null for a guest
 * @param input the answers with optional localityId and radiusKm, unvalidated
 * @returns the validated selection and whether it was stored, or
 * VALIDATION / NOT_FOUND
 */
export async function saveMatchCriteria(
  { profiles, localities }: Deps,
  actor: Actor | null,
  input: unknown,
): Promise<Result<{ answers: MatchSelection; stored: boolean }>> {
  const parsed = matchAnswersSchema.safeParse(input);
  if (!parsed.success) {
    return err(
      domainError("VALIDATION", "Choose one of the listed options.", {
        criteria: "Choose one of the listed options.",
      }),
    );
  }
  const { localityId } = parsed.data;
  if (localityId && !(await localities.findById(localityId))) {
    return err(domainError("NOT_FOUND", "We don't know that area."));
  }
  if (actor?.role !== "adopter") {
    return ok({ answers: parsed.data, stored: false });
  }
  await profiles.saveCriteria(actor.userId, parsed.data);
  return ok({ answers: parsed.data, stored: true });
}
