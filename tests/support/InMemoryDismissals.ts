import type { DismissalRepository } from "@/application/ports/DismissalRepository";

export class InMemoryDismissals implements DismissalRepository {
  readonly rows = new Map<string, Date>();

  constructor(private readonly knownPets: readonly string[] = []) {}

  private key(userId: string, petId: string) {
    return `${userId}:${petId}`;
  }

  async dismiss(userId: string, petId: string, until: Date) {
    if (!this.knownPets.includes(petId)) return false;
    this.rows.set(this.key(userId, petId), until);
    return true;
  }

  async activePetIds(userId: string, now: Date) {
    return [...this.rows]
      .filter(([key, until]) => key.startsWith(`${userId}:`) && until > now)
      .map(([key]) => key.slice(userId.length + 1));
  }
}
