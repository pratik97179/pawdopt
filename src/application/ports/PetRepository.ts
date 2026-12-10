import type { MatchCriteria } from "@/domain/matching/criteria";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import type { GeoPoint } from "@/domain/geo/haversine";
import type {
  Compatibility,
  GroomingLevel,
  PetSex,
  PetSize,
  PetStatus,
  Species,
} from "@/domain/pet/Pet";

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

export type PetPhoto = Readonly<{
  pathBase: string;
  alt: string;
  width: number;
  height: number;
}>;

export type PetShelter = Readonly<{
  slug: string;
  name: string;
  locality: string;
  lat: number;
  lng: number;
  verified: boolean;
  logoPath: string | null;
  typicalReplyHours: number;
  adoptions: number;
}>;

export type PetProfile = Readonly<{
  id: string;
  name: string;
  species: Species;
  breed: string;
  sex: PetSex;
  neutered: boolean;
  ageMonths: number | null;
  weightKg: number;
  status: PetStatus;
  waitingDays: number;
  goodWithKids: Compatibility;
  goodWithCats: Compatibility;
  goodWithDogs: Compatibility;
  flatFriendly: boolean;
  maxAloneHours: number;
  energy: number;
  exerciseHours: number;
  grooming: GroomingLevel;
  houseTrained: boolean;
  vaccinated: boolean;
  microchipped: boolean;
  story: string;
  feeInr: number;
  feeIncludes: string;
  photos: readonly PetPhoto[];
  shelter: PetShelter;
}>;

export interface PetRepository {
  /**
   * Loads one pet with its photos in order and its shelter.
   * @param id the pet id
   * @returns the profile in any status, or null when no pet has the id
   */
  findProfile(id: string): Promise<PetProfile | null>;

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
