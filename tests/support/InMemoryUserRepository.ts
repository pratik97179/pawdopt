import type {
  MemberDetails,
  UserRecord,
  UserRepository,
} from "../../src/application/ports/UserRepository";

/** Map-backed UserRepository for unit tests. */
export class InMemoryUserRepository implements UserRepository {
  private readonly rows = new Map<string, UserRecord>();

  constructor(seed: readonly UserRecord[] = []) {
    for (const user of seed) this.rows.set(user.id, user);
  }

  async findById(id: string): Promise<UserRecord | null> {
    return this.rows.get(id) ?? null;
  }

  async joinOnce(id: string, details: MemberDetails): Promise<boolean> {
    const row = this.rows.get(id);
    if (!row || row.role !== null) return false;
    this.rows.set(id, { ...row, ...details, role: "member" });
    return true;
  }

  async updateDetails(id: string, details: MemberDetails): Promise<boolean> {
    const row = this.rows.get(id);
    if (!row) return false;
    this.rows.set(id, { ...row, ...details });
    return true;
  }
}
