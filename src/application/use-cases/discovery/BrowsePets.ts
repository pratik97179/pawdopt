import { DEFAULT_LOCALITY_NAME } from "@/domain/matching/criteria";
import { isInAgeBand } from "@/domain/pet/ageBand";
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
  hasMore: boolean;
  locality: Locality;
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

/**
 * Lists every available pet that passes the filters, longest waiting first.
 * Unknown or invalid query values are ignored rather than rejected.
 * @param deps pet and locality stores
 * @param params raw URL query params
 * @returns the first page with the total count, or NOT_FOUND for an unknown area
 */
export async function browsePets(
  { pets, localities }: Deps,
  params: Readonly<Record<string, string | string[] | undefined>>,
): Promise<Result<BrowsePage>> {
  const query = parseBrowseQuery(params);
  const locality = query.locality
    ? await localities.findById(query.locality)
    : await localities.findByName(DEFAULT_LOCALITY_NAME);
  if (!locality)
    return err(domainError("NOT_FOUND", "We don't know that area."));

  const candidates = await pets.browse(toBrowseFilters(query), {
    lat: locality.lat,
    lng: locality.lng,
  });
  const { age } = query;
  const matching = age
    ? candidates.filter(({ pet }) => isInAgeBand(pet.ageMonths, age))
    : candidates;
  const limit = query.limit ?? BROWSE_PAGE_SIZE;

  return ok({
    total: matching.length,
    items: matching.slice(0, limit),
    hasMore: matching.length > limit,
    locality,
  });
}
