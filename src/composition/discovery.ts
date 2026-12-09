import { getMatches as getMatchesUseCase } from "@/application/use-cases/discovery/GetMatches";
import type { GetMatchesInput } from "@/application/dto/getMatches";
import { listLocalities as listUseCase } from "@/application/use-cases/discovery/ListLocalities";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleLocalityRepository } from "@/infrastructure/db/repositories/DrizzleLocalityRepository";
import { DrizzlePetRepository } from "@/infrastructure/db/repositories/DrizzlePetRepository";

/**
 * Runs GetMatches against the database.
 * @param input criteria, optional cursor and page size
 * @returns the use case result
 */
export function getMatches(input: GetMatchesInput) {
  const db = getDb();
  return getMatchesUseCase(
    {
      pets: new DrizzlePetRepository(db),
      localities: new DrizzleLocalityRepository(db),
    },
    input,
  );
}

/**
 * Lists the seeded localities sorted by name.
 * @returns every locality
 */
export function listLocalities() {
  return listUseCase(new DrizzleLocalityRepository(getDb()));
}
