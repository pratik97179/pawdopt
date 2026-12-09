import type { MatchCriteria } from "@/domain/matching/criteria";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import type { Species } from "@/domain/pet/Pet";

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

export interface PetRepository {
  /**
   * Lists every available pet that meets the criteria's hard constraints and radius.
   * @param criteria the adopter's home description
   * @returns candidates, longest waiting first
   */
  findMatches(criteria: MatchCriteria): Promise<readonly MatchCandidate[]>;
}
