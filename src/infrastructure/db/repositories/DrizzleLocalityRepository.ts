import { asc, eq } from "drizzle-orm";
import type {
  Locality,
  LocalityRepository,
} from "@/application/ports/LocalityRepository";
import type { Database } from "../connection";
import { localities } from "../schema";

const columns = {
  id: localities.id,
  name: localities.name,
  lat: localities.lat,
  lng: localities.lng,
};

export class DrizzleLocalityRepository implements LocalityRepository {
  constructor(private readonly db: Database) {}

  async listAll(): Promise<readonly Locality[]> {
    return this.db
      .select(columns)
      .from(localities)
      .orderBy(asc(localities.name));
  }

  async findById(id: string): Promise<Locality | null> {
    const [row] = await this.db
      .select(columns)
      .from(localities)
      .where(eq(localities.id, id))
      .limit(1);
    return row ?? null;
  }

  async findByName(name: string): Promise<Locality | null> {
    const [row] = await this.db
      .select(columns)
      .from(localities)
      .where(eq(localities.name, name))
      .limit(1);
    return row ?? null;
  }
}
