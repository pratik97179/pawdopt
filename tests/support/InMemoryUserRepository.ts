import type {
  UserRecord,
  UserRepository,
} from "../../src/application/ports/UserRepository";
import type { UserRole } from "../../src/domain/user/Role";

/** Map-backed UserRepository for unit tests. */
export class InMemoryUserRepository implements UserRepository {
  private readonly rows = new Map<
    string,
    { name: string | null; role: UserRole | null }
  >();

  constructor(seed: readonly UserRecord[] = []) {
    for (const { id, name, role } of seed) this.rows.set(id, { name, role });
  }

  async findById(id: string): Promise<UserRecord | null> {
    const row = this.rows.get(id);
    return row ? { id, ...row } : null;
  }

  async assignRoleOnce(
    id: string,
    role: UserRole,
    name: string,
  ): Promise<boolean> {
    const row = this.rows.get(id);
    if (!row || row.role !== null) return false;
    this.rows.set(id, { name, role });
    return true;
  }
}
