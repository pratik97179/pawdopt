import type {
  MemberDetails,
  MemberProfile,
  ProfileDetails,
  UserRecord,
  UserRepository,
} from "../../src/application/ports/UserRepository";

/** Map-backed UserRepository for unit tests. */
export class InMemoryUserRepository implements UserRepository {
  private readonly rows = new Map<
    string,
    UserRecord & Partial<MemberProfile>
  >();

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

  async updateDetails(id: string, details: ProfileDetails): Promise<boolean> {
    const row = this.rows.get(id);
    if (!row) return false;
    this.rows.set(id, { ...row, ...details });
    return true;
  }

  async findProfile(id: string): Promise<MemberProfile | null> {
    const row = this.rows.get(id);
    if (!row) return null;
    const { name, isFoster, bio = "", areaId = null, photoKey = null } = row;
    return { name, isFoster, bio, areaId, photoKey };
  }

  async setPhoto(id: string, photoKey: string | null): Promise<void> {
    const row = this.rows.get(id);
    if (row) this.rows.set(id, { ...row, photoKey });
  }
}
