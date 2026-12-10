import { searchArea, type MatchSelection } from "@/domain/matching/criteria";
import { reasons } from "@/domain/matching/reasons";
import { isMatch } from "@/domain/matching/specifications";
import { haversineKm } from "@/domain/geo/haversine";
import type { PetStatus } from "@/domain/pet/Pet";
import { domainError } from "@/domain/shared/DomainError";
import { err, ok, type Result } from "@/domain/shared/Result";
import { getPetProfileSchema } from "../../dto/getPetProfile";
import type { PetProfile, PetRepository } from "../../ports/PetRepository";

const HIDDEN_STATUSES: ReadonlySet<PetStatus> = new Set(["draft", "archived"]);

export type PetProfileView = Readonly<{
  pet: PetProfile;
  /** Why the pet suits the viewer's saved answers; empty when it does not or none are saved. */
  fitReasons: readonly string[];
}>;

type Deps = Readonly<{ pets: PetRepository }>;

/** Match reasons for the saved answers, only when the pet passes every one of them. */
function fitFor(
  pet: PetProfile,
  saved: MatchSelection,
): readonly string[] {
  const { origin, radiusKm } = searchArea(saved);
  const criteria = { ...saved, origin, radiusKm };
  const traits = { ...pet, distanceKm: haversineKm(origin, pet.shelter) };
  return isMatch(traits, criteria) ? reasons(traits, criteria) : [];
}

/**
 * Loads a pet's public profile.
 * @param deps pet store
 * @param input the pet id, unvalidated
 * @param saved the viewer's saved answers, or null
 * @returns the profile, or NOT_FOUND for an unknown, draft or archived pet
 */
export async function getPetProfile(
  { pets }: Deps,
  input: unknown,
  saved: MatchSelection | null = null,
): Promise<Result<PetProfileView>> {
  const parsed = getPetProfileSchema.safeParse(input);
  const pet = parsed.success ? await pets.findProfile(parsed.data.petId) : null;
  if (!pet || HIDDEN_STATUSES.has(pet.status)) {
    return err(domainError("NOT_FOUND", "This pet's page has moved on."));
  }
  const fitReasons = saved ? fitFor(pet, saved) : [];
  return ok({ pet, fitReasons });
}
