import { revalidateTag, unstable_cache } from "next/cache";
import type { PetRepository } from "@/application/ports/PetRepository";
import type { Database } from "@/infrastructure/db/connection";
import { DrizzlePetRepository } from "@/infrastructure/db/repositories/DrizzlePetRepository";

const TAG = "listed-pets";
/** Waiting days and ages are worked out when read, so answers are not kept for long. */
const MAX_AGE_SECONDS = 300;

/**
 * Remembers what a query about listed pets answered, for every visitor. Only
 * for answers that depend on the arguments alone, never on who is asking.
 * @param name unique per query
 * @param load runs the query; its arguments and result must survive JSON
 * @returns the same query, answered from the cache when it can be
 */
export const shareListedPets = <Args extends unknown[], Result>(
  name: string,
  load: (...args: Args) => Promise<Result>,
) =>
  unstable_cache(load, [TAG, name], {
    tags: [TAG],
    revalidate: MAX_AGE_SECONDS,
  });

/** Forgets every shared answer. Call from a server action that changed a listed pet or its owner. */
export const refreshListedPets = () => revalidateTag(TAG);

/**
 * The pet repository with its public queries shared between visitors.
 * @param db database read on a miss
 * @returns the repository
 */
export function sharedPetRepository(db: Database): PetRepository {
  const pets = new DrizzlePetRepository(db);
  return {
    findProfile: shareListedPets("profile", (id: string) => pets.findProfile(id)),
    findMatches: shareListedPets("matches", (criteria: Parameters<PetRepository["findMatches"]>[0]) =>
      pets.findMatches(criteria),
    ),
    browse: shareListedPets("browse", (...query: Parameters<PetRepository["browse"]>) =>
      pets.browse(...query),
    ),
    findListed: (ids, origin) => pets.findListed(ids, origin),
  };
}
