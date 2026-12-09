import {
  DEFAULT_LOCALITY_NAME,
  DEFAULT_RADIUS_KM,
  type MatchCriteria,
} from "@/domain/matching/criteria";
import { reasons } from "@/domain/matching/reasons";
import { score } from "@/domain/matching/score";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import { getMatchesSchema } from "../../dto/getMatches";
import type {
  Locality,
  LocalityRepository,
} from "../../ports/LocalityRepository";
import type { PetRepository, PetSummary } from "../../ports/PetRepository";
import {
  comparePositions,
  decodeCursor,
  encodeCursor,
  type MatchPosition,
} from "./matchCursor";

export type MatchItem = Readonly<{
  pet: PetSummary;
  score: number;
  reasons: readonly string[];
  distanceKm: number;
  waitingDays: number;
}>;

export type MatchPage = Readonly<{
  total: number;
  items: readonly MatchItem[];
  nextCursor: string | null;
  locality: Locality;
  radiusKm: number;
}>;

type Deps = Readonly<{ pets: PetRepository; localities: LocalityRepository }>;

/**
 * Finds available pets that fit a home description, best fit first.
 * Scoring lives in the domain; the repository only filters.
 * @param deps pet and locality stores
 * @param input criteria, optional cursor and page size
 * @returns the page with the total match count, or VALIDATION / NOT_FOUND
 */
export async function getMatches(
  { pets, localities }: Deps,
  input: unknown,
): Promise<Result<MatchPage>> {
  const parsed = getMatchesSchema.safeParse(input);
  if (!parsed.success) {
    return err(domainError("VALIDATION", "Check your answers and try again."));
  }
  const { criteria: answers, cursor, limit } = parsed.data;

  const locality = answers.localityId
    ? await localities.findById(answers.localityId)
    : await localities.findByName(DEFAULT_LOCALITY_NAME);
  if (!locality)
    return err(domainError("NOT_FOUND", "We don't know that area."));

  const start = cursor ? decodeCursor(cursor) : null;
  if (cursor && !start) {
    return err(domainError("VALIDATION", "That page link is out of date."));
  }

  const radiusKm = answers.radiusKm ?? DEFAULT_RADIUS_KM;
  const criteria: MatchCriteria = {
    home: answers.home,
    household: answers.household,
    away: answers.away,
    origin: { lat: locality.lat, lng: locality.lng },
    radiusKm,
  };

  const candidates = await pets.findMatches(criteria);
  const ranked = candidates
    .map(({ pet, traits }) => ({
      pet,
      score: score(traits, criteria),
      reasons: reasons(traits, criteria),
      distanceKm: traits.distanceKm,
      waitingDays: traits.waitingDays,
    }))
    .sort((a, b) =>
      comparePositions(
        { score: a.score, waitingDays: a.waitingDays, id: a.pet.id },
        { score: b.score, waitingDays: b.waitingDays, id: b.pet.id },
      ),
    );

  const after = start
    ? ranked.filter((item) => comparePositions(start, position(item)) < 0)
    : ranked;
  const items = after.slice(0, limit);
  const last = items.at(-1);
  const nextCursor =
    last && after.length > limit ? encodeCursor(position(last)) : null;

  return ok({ total: ranked.length, items, nextCursor, locality, radiusKm });
}

function position(item: MatchItem): MatchPosition {
  return {
    score: item.score,
    waitingDays: item.waitingDays,
    id: item.pet.id,
  };
}
