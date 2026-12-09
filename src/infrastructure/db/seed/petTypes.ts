import type {
  Compatibility,
  GroomingLevel,
  PetSex,
  PetSize,
  Species,
} from "../../../domain/pet/Pet";
import type { PhotoKey } from "./photos";
import type { ShelterSlug } from "./shelters";

export type PetSeed = {
  name: string;
  shelter: ShelterSlug;
  species: Species;
  breed: string;
  sex: PetSex;
  ageMonths: number;
  size: PetSize;
  weightKg: number;
  kids: Compatibility;
  cats: Compatibility;
  dogs: Compatibility;
  flatFriendly: boolean;
  maxAloneHours: number;
  energy: number;
  grooming: GroomingLevel;
  waitingDays: number;
  photos: readonly PhotoKey[];
  story: string;
};
