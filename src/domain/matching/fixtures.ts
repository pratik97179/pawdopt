import type { MatchCriteria } from "./criteria";
import type { MatchablePet } from "./MatchablePet";

export const criteria = (over: Partial<MatchCriteria> = {}): MatchCriteria => ({
  home: "flat",
  household: "adults",
  away: "few_hours",
  origin: { lat: 12.971891, lng: 77.641154 },
  radiusKm: 10,
  ...over,
});

export const pet = (over: Partial<MatchablePet> = {}): MatchablePet => ({
  flatFriendly: true,
  goodWithKids: "yes",
  goodWithCats: "yes",
  goodWithDogs: "yes",
  maxAloneHours: 8,
  energy: 2,
  waitingDays: 0,
  distanceKm: 0,
  ...over,
});
