import type {
  Locality,
  LocalityRepository,
} from "@/application/ports/LocalityRepository";
import type {
  MatchCandidate,
  PetRepository,
} from "@/application/ports/PetRepository";
import type { MatchCriteria } from "@/domain/matching/criteria";
import { isMatch } from "@/domain/matching/specifications";

export class InMemoryLocalities implements LocalityRepository {
  constructor(private readonly rows: readonly Locality[]) {}

  async listAll() {
    return [...this.rows].sort((a, b) => a.name.localeCompare(b.name));
  }

  async findById(id: string) {
    return this.rows.find((row) => row.id === id) ?? null;
  }

  async findByName(name: string) {
    return this.rows.find((row) => row.name === name) ?? null;
  }
}

export class InMemoryPets implements PetRepository {
  constructor(private readonly rows: readonly MatchCandidate[]) {}

  async findMatches(criteria: MatchCriteria) {
    return this.rows
      .filter((row) => isMatch(row.traits, criteria))
      .sort((a, b) => b.traits.waitingDays - a.traits.waitingDays);
  }
}
