import {
  filterRadiusKm,
  searchArea,
  type CriteriaAnswers,
  type MatchCriteria,
  type MatchSelection,
  type Place,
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
  BrowseCandidate,
  BrowseFilters,
  PetRepository,
} from "../../ports/PetRepository";

export type BrowsePage = Readonly<{
  total: number;
  items: readonly BrowseCandidate[];
  nextCursor: string | null;
  sort: BrowseSort;
  fitAvailable: boolean;
}>;

type Deps = Readonly<{ pets: PetRepository }>;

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
    radiusKm:
      query.radius === undefined ? undefined : filterRadiusKm(query.radius),
    includeReserved: query.reserved ?? false,
  };
}

/** The place distances are measured from: the one in the URL, else the viewer's saved one. */
function placeFor(
  query: BrowseQuery,
  saved: MatchSelection | null,
): Place | null {
  const { near, lat, lng } = query;
  if (lat !== undefined && lng !== undefined) {
    return { name: near ?? "", lat, lng };
  }
  return saved?.place ?? null;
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
 * @param deps pet store
 * @param params raw URL query params, including an optional `cursor`
 * @param saved the viewer's saved answers, or null
 * @returns a page with the total count, or VALIDATION for a cursor that
 * cannot be read
 */
export async function browsePets(
  { pets }: Deps,
  params: Readonly<Record<string, string | string[] | undefined>>,
  saved: MatchSelection | null = null,
): Promise<Result<BrowsePage>> {
  const query = parseBrowseQuery(params);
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

  const area = searchArea({
    place: placeFor(query, saved) ?? undefined,
    radiusKm: query.radius,
  });
  const candidates = await pets.browse(toBrowseFilters(query), area.origin);
  const { age } = query;
  const criteria: MatchCriteria | null = answers && {
    ...answers,
    origin: area.origin,
    radiusKm: area.radiusKm,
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
    sort,
    fitAvailable,
  });
}
