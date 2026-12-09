import {
  DEFAULT_LOCALITY_NAME,
  DEFAULT_RADIUS_KM,
  type CriteriaAnswers,
  type MatchCriteria,
  type MatchSelection,
} from "@/domain/matching/criteria";
import { score } from "@/domain/matching/score";
import { isInAgeBand } from "@/domain/pet/ageBand";
import { sortKey, type BrowseSort } from "@/domain/pet/browseSort";
import {
  comparePositions,
  decodeCursor,
  encodeCursor,
} from "@/domain/shared/cursor";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import {
  BROWSE_PAGE_SIZE,
  parseBrowseQuery,
  type BrowseQuery,
} from "../../dto/browsePets";
import type {
  Locality,
  LocalityRepository,
} from "../../ports/LocalityRepository";
import type {
  BrowseCandidate,
  BrowseFilters,
  PetRepository,
} from "../../ports/PetRepository";

export type BrowsePage = Readonly<{
  total: number;
  items: readonly BrowseCandidate[];
  nextCursor: string | null;
  locality: Locality;
  sort: BrowseSort;
  fitAvailable: boolean;
}>;

type Deps = Readonly<{ pets: PetRepository; localities: LocalityRepository }>;

/**
 * Maps parsed query filters to the repository's column filters.
 * @param query validated browse query
 * @returns filters the repository understands
 */
export function toBrowseFilters(query: BrowseQuery): BrowseFilters {
  return {
    species: query.species,
    size: query.size,
    sex: query.sex,
    goodWithKids: query.kids,
    goodWithCats: query.cats,
    goodWithDogs: query.dogs,
    flatFriendly: query.flat,
    radiusKm: query.radius,
    includeReserved: query.reserved ?? false,
  };
}

/** The sentence answers that drive "best fit", from the URL or the viewer's saved ones. */
function criteriaFor(
  query: BrowseQuery,
  saved: MatchSelection | null,
): CriteriaAnswers | null {
  const { home, household, away } = query;
  if (home && household && away) return { home, household, away };
  return saved;
}

/**
 * Lists available pets that pass the filters in the chosen order, one page at a time.
 * Unknown or invalid query values are ignored rather than rejected. Best fit is
 * offered only when sentence answers are in the URL or saved; it is then the
 * default, otherwise newest is.
 * @param deps pet and locality stores
 * @param params raw URL query params, including an optional `cursor`
 * @param saved the viewer's saved answers, or null
 * @returns a page with the total count, or NOT_FOUND for an unknown area, or
 * VALIDATION for a cursor that cannot be read
 */
export async function browsePets(
  { pets, localities }: Deps,
  params: Readonly<Record<string, string | string[] | undefined>>,
  saved: MatchSelection | null = null,
): Promise<Result<BrowsePage>> {
  const query = parseBrowseQuery(params);
  const locality = query.locality
    ? await localities.findById(query.locality)
    : await localities.findByName(DEFAULT_LOCALITY_NAME);
  if (!locality)
    return err(domainError("NOT_FOUND", "We don't know that area."));

  const start = query.cursor ? decodeCursor(query.cursor) : null;
  if (query.cursor && !start) {
    return err(domainError("VALIDATION", "That page link is out of date."));
  }

  const answers = criteriaFor(query, saved);
  const fitAvailable = answers !== null;
  const sort: BrowseSort =
    query.sort === "best" && !fitAvailable
      ? "newest"
      : (query.sort ?? (fitAvailable ? "best" : "newest"));

  const origin = { lat: locality.lat, lng: locality.lng };
  const candidates = await pets.browse(toBrowseFilters(query), origin);
  const { age } = query;
  const criteria: MatchCriteria | null = answers && {
    ...answers,
    origin,
    radiusKm: query.radius ?? DEFAULT_RADIUS_KM,
  };

  const ranked = candidates
    .filter(({ pet }) => !age || isInAgeBand(pet.ageMonths, age))
    .map((candidate) => ({
      candidate,
      position: {
        id: candidate.pet.id,
        key: sortKey(sort, {
          score: criteria ? score(candidate.traits, criteria) : 0,
          distanceKm: candidate.distanceKm,
          listedAt: candidate.listedAt,
        }),
      },
    }))
    .sort((a, b) => comparePositions(a.position, b.position));

  const after = start
    ? ranked.filter(({ position }) => comparePositions(start, position) < 0)
    : ranked;
  const page = after.slice(0, BROWSE_PAGE_SIZE);
  const last = page.at(-1);

  return ok({
    total: ranked.length,
    items: page.map(({ candidate }) => candidate),
    nextCursor:
      last && after.length > BROWSE_PAGE_SIZE
        ? encodeCursor(last.position)
        : null,
    locality,
    sort,
    fitAvailable,
  });
}
