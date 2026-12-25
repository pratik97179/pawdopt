import type { Actor } from "@/application/Actor";
import { dismissPet as dismissUseCase } from "@/application/use-cases/discovery/DismissPet";
import { heartPet as heartUseCase } from "@/application/use-cases/discovery/HeartPet";
import { listHearted as listHeartedUseCase } from "@/application/use-cases/discovery/ListHearted";
import {
  getMatches as getMatchesUseCase,
  type Viewer,
} from "@/application/use-cases/discovery/GetMatches";
import { getPetProfile as getProfileUseCase } from "@/application/use-cases/discovery/GetPetProfile";
import { browsePets as browseUseCase } from "@/application/use-cases/discovery/BrowsePets";
import { previewBrowseOptions as previewUseCase } from "@/application/use-cases/discovery/PreviewBrowseOptions";
import { suggestLoosening as suggestUseCase } from "@/application/use-cases/discovery/SuggestLoosening";
import {
  NOTHING_SAVED,
  searchArea,
  type MatchSelection,
  type SavedSearch,
} from "@/domain/matching/criteria";
import { DrizzleDismissalRepository } from "@/infrastructure/db/repositories/DrizzleDismissalRepository";
import { DrizzleShortlistRepository } from "@/infrastructure/db/repositories/DrizzleShortlistRepository";
import type { GetMatchesInput } from "@/application/dto/getMatches";
import { getDb } from "@/infrastructure/db/client";
import { DrizzlePetRepository } from "@/infrastructure/db/repositories/DrizzlePetRepository";

function matchDeps() {
  const db = getDb();
  return {
    pets: new DrizzlePetRepository(db),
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
 * Runs HeartPet against the database.
 * @param actor the signed-in user, or null
 * @param input the pet id and whether it is hearted, unvalidated
 * @returns the use case result
 */
export function heartPet(actor: Actor | null, input: unknown) {
  return heartUseCase(
    { shortlist: new DrizzleShortlistRepository(getDb()) },
    actor,
    input,
  );
}

/**
 * Runs ListHearted against the database.
 * @param actor the signed-in user, or null
 * @param remembered ids hearted in this browser before signing in
 * @param selection answers whose place distances are measured from
 * @returns the hearted pets, first hearted first
 */
export function listHearted(
  actor: Actor | null,
  remembered: readonly string[],
  selection: MatchSelection,
) {
  const db = getDb();
  return listHeartedUseCase(
    {
      pets: new DrizzlePetRepository(db),
      shortlist: new DrizzleShortlistRepository(db),
    },
    actor,
    remembered,
    searchArea(selection).origin,
  );
}

/**
 * Runs BrowsePets against the database.
 * @param params raw URL query params, including an optional cursor
 * @param saved the viewer's saved sentence answers and location
 * @returns the page of pets or an error
 */
export function browsePets(
  params: Readonly<Record<string, string | string[] | undefined>>,
  saved: SavedSearch = NOTHING_SAVED,
) {
  return browseUseCase(matchDeps(), params, saved);
}

/**
 * Runs PreviewBrowseOptions against the database.
 * @param params the current URL query params
 * @param patches one set of params per filter choice
 * @param saved the viewer's saved sentence answers and location
 * @returns per choice, the pet count
 */
export function previewBrowseOptions(
  params: Readonly<Record<string, string | string[] | undefined>>,
  patches: readonly Readonly<Record<string, string>>[],
  saved: SavedSearch = NOTHING_SAVED,
) {
  return previewUseCase(matchDeps(), params, patches, saved);
}

/**
 * Runs GetPetProfile against the database.
 * @param input the pet id, unvalidated
 * @param saved the viewer's saved sentence answers, or null
 * @returns the profile with fit reasons, or NOT_FOUND
 */
export function getPetProfile(
  input: unknown,
  saved: MatchSelection | null = null,
) {
  return getProfileUseCase(matchDeps(), input, saved);
}
