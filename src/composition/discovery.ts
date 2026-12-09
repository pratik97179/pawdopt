import type { Actor } from "@/application/Actor";
import { dismissPet as dismissUseCase } from "@/application/use-cases/discovery/DismissPet";
import {
  getMatches as getMatchesUseCase,
  type Viewer,
} from "@/application/use-cases/discovery/GetMatches";
import { browsePets as browseUseCase } from "@/application/use-cases/discovery/BrowsePets";
import { suggestLoosening as suggestUseCase } from "@/application/use-cases/discovery/SuggestLoosening";
import type { MatchSelection } from "@/domain/matching/criteria";
import { DrizzleDismissalRepository } from "@/infrastructure/db/repositories/DrizzleDismissalRepository";
import type { GetMatchesInput } from "@/application/dto/getMatches";
import { listLocalities as listUseCase } from "@/application/use-cases/discovery/ListLocalities";
import { getDb } from "@/infrastructure/db/client";
import { DrizzleLocalityRepository } from "@/infrastructure/db/repositories/DrizzleLocalityRepository";
import { DrizzlePetRepository } from "@/infrastructure/db/repositories/DrizzlePetRepository";

function matchDeps() {
  const db = getDb();
  return {
    pets: new DrizzlePetRepository(db),
    localities: new DrizzleLocalityRepository(db),
    dismissals: new DrizzleDismissalRepository(db),
  };
}

/**
 * Runs GetMatches against the database.
 * @param input criteria, optional cursor and page size
 * @param viewer dismissed pets to leave out
 * @returns the use case result
 */
export function getMatches(input: GetMatchesInput, viewer?: Viewer) {
  return getMatchesUseCase(matchDeps(), input, viewer);
}

/**
 * Finds the one loosest change that yields matches.
 * @param selection answers that matched nothing
 * @param viewer dismissed pets to leave out
 * @returns the suggestion, or null
 */
export function suggestLoosening(selection: MatchSelection, viewer?: Viewer) {
  return suggestUseCase(matchDeps(), selection, viewer);
}

/**
 * Runs DismissPet against the database.
 * @param actor the signed-in user, or null
 * @param input the pet id, unvalidated
 * @returns the use case result
 */
export function dismissPet(actor: Actor | null, input: unknown) {
  return dismissUseCase(
    { dismissals: new DrizzleDismissalRepository(getDb()) },
    actor,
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

/**
 * Runs BrowsePets against the database.
 * @param params raw URL query params, including an optional cursor
 * @param saved the viewer's saved sentence answers, or null
 * @returns the page of pets or an error
 */
export function browsePets(
  params: Readonly<Record<string, string | string[] | undefined>>,
  saved: MatchSelection | null = null,
) {
  const { pets, localities } = matchDeps();
  return browseUseCase({ pets, localities }, params, saved);
}
