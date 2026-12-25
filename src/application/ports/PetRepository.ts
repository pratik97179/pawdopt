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
  sex: PetSex;
  ageMonths: number | null;
  maxAloneHours: number;
  /** `ratio` is width over height, when known. */
  photo: Readonly<{ pathBase: string; alt: string; ratio?: number }> | null;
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

export type PetOwner = Readonly<{
  id: string;
  name: string;
  isFoster: boolean;
  /** Pets they have already found homes for through Pawdopt. */
  rehomed: number;
  /** What they wrote about themselves; empty when nothing. */
  bio: string;
  photoKey: string | null;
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
  photos: readonly PetPhoto[];
  /** The owner's neighbourhood; its centre stands in for their address. */
  area: GeoPoint & Readonly<{ name: string; city: string }>;
  owner: PetOwner;
}>;

export interface PetRepository {
  /**
   * Loads one pet with its photos in order and its owner.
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
   * Loads pets by id, leaving out any no longer listed.
   * @param ids the pet ids
   * @param origin the point distances are measured from
   * @returns the pets that are available or reserved, in no set order
   */
  findListed(
    ids: readonly string[],
    origin: GeoPoint,
  ): Promise<readonly MatchCandidate[]>;

  /**
   * Lists listed pets that satisfy the column filters.
   * @param filters species, size, sex, traits, radius and whether reserved pets show
   * @param origin the point distances are measured from
   * @returns candidates, longest waiting first
   */
  browse(
    filters: BrowseFilters,
    origin: GeoPoint,
  ): Promise<readonly BrowseCandidate[]>;
}
