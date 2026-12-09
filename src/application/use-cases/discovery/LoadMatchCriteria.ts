import type { CriteriaAnswers } from "@/domain/matching/criteria";
import type { Actor } from "../../Actor";
import { matchAnswersSchema } from "../../dto/matchAnswers";
import type { AdopterProfileRepository } from "../../ports/AdopterProfileRepository";

/**
 * Reads an adopter's saved sentence answers.
 * @param profiles adopter profile store
 * @param actor the signed-in user, or null for a guest
 * @returns the saved answers, or null for guests, other roles and bad data
 */
export async function loadMatchCriteria(
  profiles: AdopterProfileRepository,
  actor: Actor | null,
): Promise<CriteriaAnswers | null> {
  if (actor?.role !== "adopter") return null;
  const parsed = matchAnswersSchema.safeParse(
    await profiles.findCriteria(actor.userId),
  );
  return parsed.success ? parsed.data : null;
}
