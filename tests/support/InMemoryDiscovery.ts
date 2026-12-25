import type {
  BrowseCandidate,
  BrowseFilters,
  MatchCandidate,
  PetProfile,
  PetRepository,
} from "@/application/ports/PetRepository";
import type { MatchCriteria } from "@/domain/matching/criteria";
import { isMatch } from "@/domain/matching/specifications";

const DAY_MS = 86_400_000;
const LISTED_EPOCH = Date.UTC(2026, 0, 1);

export class InMemoryPets implements PetRepository {
  constructor(
    private readonly rows: readonly MatchCandidate[],
    private readonly profiles: readonly PetProfile[] = [],
  ) {}

  async findProfile(id: string) {
    return this.profiles.find((profile) => profile.id === id) ?? null;
  }

  async findMatches(criteria: MatchCriteria) {
    return this.rows
      .filter((row) => isMatch(row.traits, criteria))
      .sort((a, b) => b.traits.waitingDays - a.traits.waitingDays);
  }

  async findListed(ids: readonly string[]) {
    return this.rows.filter(({ pet }) => ids.includes(pet.id));
  }

  async browse(filters: BrowseFilters): Promise<readonly BrowseCandidate[]> {
    const { species, goodWithKids, goodWithCats, goodWithDogs } = filters;
    return this.rows
      .filter(({ pet, traits }) => {
        if (species && pet.species !== species) return false;
        if (goodWithKids && traits.goodWithKids !== "yes") return false;
        if (goodWithCats && traits.goodWithCats !== "yes") return false;
        if (goodWithDogs && traits.goodWithDogs !== "yes") return false;
        if (filters.flatFriendly && !traits.flatFriendly) return false;
        return (
          filters.radiusKm === undefined ||
          traits.distanceKm <= filters.radiusKm
        );
      })
      .map(({ pet, traits }) => ({
        pet,
        reserved: false,
        distanceKm: traits.distanceKm,
        waitingDays: traits.waitingDays,
        listedAt: LISTED_EPOCH - traits.waitingDays * DAY_MS,
        traits,
      }))
      .sort((a, b) => b.waitingDays - a.waitingDays);
  }
}
