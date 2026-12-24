import type {
  Compatibility,
  GroomingLevel,
  PetSex,
  PetSize,
  Species,
} from "../../../domain/pet/Pet";
import type { PhotoKey } from "./photos";
import type { TestUserKey } from "./users";

export type PetSeed = {
  name: string;
  owner: TestUserKey;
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
