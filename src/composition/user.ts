import {
  completeWelcome as completeWelcomeUseCase,
  type CompleteWelcomeInput,
} from "@/application/use-cases/user/CompleteWelcome";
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
