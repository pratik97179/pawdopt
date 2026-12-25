import type { Compatibility } from "../pet/Pet";

/** The pet traits matching reads, plus its distance from the adopter. */
export type MatchablePet = Readonly<{
  flatFriendly: boolean;
  goodWithKids: Compatibility;
  goodWithCats: Compatibility;
  goodWithDogs: Compatibility;
  maxAloneHours: number;
  energy: number;
  waitingDays: number;
  distanceKm: number;
}>;
