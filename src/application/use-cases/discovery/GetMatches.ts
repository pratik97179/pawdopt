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
import type { DismissalRepository } from "../../ports/DismissalRepository";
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
  hidden: number;
  items: readonly MatchItem[];
  nextCursor: string | null;
  locality: Locality;
  radiusKm: number;
}>;

type Deps = Readonly<{
  pets: PetRepository;
  localities: LocalityRepository;
  dismissals?: DismissalRepository;
}>;

/** Who is looking: an adopter's stored dismissals and a guest's remembered ones. */
export type Viewer = Readonly<{
  userId?: string;
  dismissedPetIds?: readonly string[];
  now?: Date;
}>;

/**
 * Finds available pets that fit a home description, best fit first.
 * Scoring lives in the domain; the repository only filters.
 * @param deps pet and locality stores
 * @param input criteria, optional cursor and page size
 * @param viewer pets to leave out because they were dismissed
 * @returns the page with the total match count and how many matches were
 * hidden by dismissals, or VALIDATION / NOT_FOUND
 */
export async function getMatches(
  { pets, localities, dismissals }: Deps,
  input: unknown,
  viewer: Viewer = {},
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

  const hiddenIds = new Set(viewer.dismissedPetIds);
  if (viewer.userId && dismissals) {
    const stored = await dismissals.activePetIds(
      viewer.userId,
      viewer.now ?? new Date(),
    );
    stored.forEach((id) => hiddenIds.add(id));
  }

  const candidates = await pets.findMatches(criteria);
  const visible = candidates.filter(({ pet }) => !hiddenIds.has(pet.id));
  const ranked = visible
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

  return ok({
    total: ranked.length,
    hidden: candidates.length - visible.length,
    items,
    nextCursor,
    locality,
    radiusKm,
  });
}

function position(item: MatchItem): MatchPosition {
  return {
    score: item.score,
    waitingDays: item.waitingDays,
    id: item.pet.id,
  };
}
