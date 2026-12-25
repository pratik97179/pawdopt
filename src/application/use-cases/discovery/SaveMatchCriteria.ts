import type { MatchSelection } from "@/domain/matching/criteria";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { matchAnswersSchema } from "../../dto/matchAnswers";
import type { AdopterProfileRepository } from "../../ports/AdopterProfileRepository";

type Deps = Readonly<{ profiles: AdopterProfileRepository }>;

/**
 * Validates the sentence answers, place and radius and stores them on an
 * member's adopter profile. Guests and other roles are validated only; the caller
 * keeps them in a cookie.
 * @param deps adopter profile store
 * @param actor the signed-in user, or null for a guest
 * @param input the answers with optional place and radiusKm, unvalidated
 * @returns the validated selection and whether it was stored, or VALIDATION
 */
export async function saveMatchCriteria(
  { profiles }: Deps,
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
  if (actor?.role !== "member") {
    return ok({ answers: parsed.data, stored: false });
  }
  await profiles.saveCriteria(actor.userId, parsed.data);
  return ok({ answers: parsed.data, stored: true });
}
