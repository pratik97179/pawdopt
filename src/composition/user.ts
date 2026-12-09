import {
  chooseRole as chooseRoleUseCase,
  type ChooseRoleInput,
} from "@/application/use-cases/user/ChooseRole";
import type { Actor } from "@/application/Actor";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleUserRepository } from "@/infrastructure/db/repositories/DrizzleUserRepository";

/**
 * Runs ChooseRole against the database.
 * @param actor the signed-in user, or null
 * @param input chosen role and name
 * @returns the use case result
 */
export function chooseRole(actor: Actor | null, input: ChooseRoleInput) {
  return chooseRoleUseCase(new DrizzleUserRepository(getDb()), actor, input);
}
