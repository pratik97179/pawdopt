import type { MatchCriteria } from "@/domain/matching/criteria";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import type { GeoPoint } from "@/domain/geo/haversine";
import type { PetSex, PetSize, Species } from "@/domain/pet/Pet";

export type PetSummary = Readonly<{
  id: string;
  name: string;
  species: Species;
  breed: string;
  ageMonths: number | null;
  shelterName: string;
  maxAloneHours: number;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

export type MatchCandidate = Readonly<{
  pet: PetSummary;
  traits: MatchablePet;
}>;

export type BrowseFilters = Readonly<{
  species?: Species;
  size?: PetSize;
  sex?: PetSex;
  goodWithKids?: boolean;
  goodWithCats?: boolean;
  goodWithDogs?: boolean;
  flatFriendly?: boolean;
  radiusKm?: number;
  includeReserved: boolean;
}>;

export type BrowseCandidate = Readonly<{
  pet: PetSummary;
  reserved: boolean;
  distanceKm: number;
  waitingDays: number;
  listedAt: number;
  traits: MatchablePet;
}>;

export interface PetRepository {
  /**
   * Lists every available pet that meets the criteria's hard constraints and radius.
   * @param criteria the adopter's home description
   * @returns candidates, longest waiting first
   */
  findMatches(criteria: MatchCriteria): Promise<readonly MatchCandidate[]>;

  /**
   * Lists listed pets of verified shelters that satisfy the column filters.
   * @param filters species, size, sex, traits, radius and whether reserved pets show
   * @param origin the point distances are measured from
   * @returns candidates, longest waiting first
   */
  browse(
    filters: BrowseFilters,
    origin: GeoPoint,
  ): Promise<readonly BrowseCandidate[]>;
}
