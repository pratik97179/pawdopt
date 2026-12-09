import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import type { Actor } from "../../Actor";
import { matchAnswersSchema } from "../../dto/matchAnswers";
import type { AdopterProfileRepository } from "../../ports/AdopterProfileRepository";

/**
 * Validates the sentence answers and stores them on an adopter's profile.
 * Guests and other roles are validated only; the caller keeps them in a cookie.
 * @param profiles adopter profile store
 * @param actor the signed-in user, or null for a guest
 * @param input the three answers, unvalidated
 * @returns the validated answers and whether they were stored, or VALIDATION
 */
export async function saveMatchCriteria(
  profiles: AdopterProfileRepository,
  actor: Actor | null,
  input: unknown,
): Promise<Result<{ answers: CriteriaAnswers; stored: boolean }>> {
  const parsed = matchAnswersSchema.safeParse(input);
  if (!parsed.success) {
    return err(
      domainError("VALIDATION", "Choose one of the listed options.", {
        criteria: "Choose one of the listed options.",
      }),
    );
  }
  if (actor?.role !== "adopter") {
    return ok({ answers: parsed.data, stored: false });
  }
  await profiles.saveCriteria(actor.userId, parsed.data);
  return ok({ answers: parsed.data, stored: true });
}
