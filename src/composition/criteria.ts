import type { Actor } from "@/application/Actor";
import { loadMatchCriteria as loadUseCase } from "@/application/use-cases/discovery/LoadMatchCriteria";
import { saveMatchCriteria as saveUseCase } from "@/application/use-cases/discovery/SaveMatchCriteria";
import { DrizzleLocalityRepository } from "@/infrastructure/db/repositories/DrizzleLocalityRepository";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleAdopterProfileRepository } from "@/infrastructure/db/repositories/DrizzleAdopterProfileRepository";

/**
 * Runs SaveMatchCriteria against the database.
 * @param actor the signed-in user, or null
 * @param input the answers with optional area and radius, unvalidated
 * @returns the use case result
 */
export function saveMatchCriteria(actor: Actor | null, input: unknown) {
  const db = getDb();
  return saveUseCase(
    {
      profiles: new DrizzleAdopterProfileRepository(db),
      localities: new DrizzleLocalityRepository(db),
    },
    actor,
    input,
  );
}

/**
 * Reads an adopter's saved answers from the database.
 * @param actor the signed-in user, or null
 * @returns the answers, or null when none apply
 */
export function loadMatchCriteria(actor: Actor | null) {
  return loadUseCase(new DrizzleAdopterProfileRepository(getDb()), actor);
}
