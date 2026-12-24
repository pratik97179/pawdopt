import {
  completeWelcome as completeWelcomeUseCase,
  type CompleteWelcomeInput,
} from "@/application/use-cases/user/CompleteWelcome";
import { updateMemberDetails as updateMemberDetailsUseCase } from "@/application/use-cases/user/UpdateMemberDetails";
import type { MemberDetails, UserRecord } from "@/application/ports/UserRepository";
import type { Actor } from "@/application/Actor";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleUserRepository } from "@/infrastructure/db/repositories/DrizzleUserRepository";

/**
 * Runs CompleteWelcome against the database.
 * @param actor the signed-in user, or null
 * @param input display name and foster tag
 * @returns the use case result
 */
export function completeWelcome(
  actor: Actor | null,
  input: CompleteWelcomeInput,
) {
  return completeWelcomeUseCase(
    new DrizzleUserRepository(getDb()),
    actor,
    input,
  );
}

/**
 * Loads the signed-in user's own record.
 * @param actor the signed-in user, or null
 * @returns the record, or null when signed out or missing
 */
export async function loadOwnRecord(
  actor: Actor | null,
): Promise<UserRecord | null> {
  if (!actor) return null;
  return new DrizzleUserRepository(getDb()).findById(actor.userId);
}

/**
 * Runs UpdateMemberDetails against the database.
 * @param actor the signed-in user, or null
 * @param input display name and foster tag
 * @returns the use case result
 */
export function updateMemberDetails(actor: Actor | null, input: MemberDetails) {
  return updateMemberDetailsUseCase(
    new DrizzleUserRepository(getDb()),
    actor,
    input,
  );
}
