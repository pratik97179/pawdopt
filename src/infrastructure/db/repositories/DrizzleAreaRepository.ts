import { and, asc, eq, sql } from "drizzle-orm";
import type {
  Area,
  AreaPoint,
  AreaRepository,
} from "@/application/ports/AreaRepository";
import { haversineKm } from "@/domain/geo/haversine";
import type { Database } from "../connection";
import { localities } from "../schema";

/** Two spots with the same name this close are the same neighbourhood. */
const SAME_AREA_KM = 10;

export class DrizzleAreaRepository implements AreaRepository {
  constructor(private readonly db: Database) {}

  all(): Promise<readonly Area[]> {
    return this.db
      .select({ id: localities.id, name: localities.name })
      .from(localities)
      .orderBy(asc(localities.name));
  }

  async find(id: string): Promise<AreaPoint | null> {
    const [area] = await this.db
      .select({
        name: localities.name,
        city: localities.city,
        lat: localities.lat,
        lng: localities.lng,
      })
      .from(localities)
      .where(eq(localities.id, id));
    return area ?? null;
  }

  async resolve(point: AreaPoint): Promise<string> {
    const namesakes = await this.db
      .select({ id: localities.id, lat: localities.lat, lng: localities.lng })
      .from(localities)
      .where(sql`lower(${localities.name}) = lower(${point.name})`);
    const [nearest] = namesakes
      .map((area) => ({ id: area.id, km: haversineKm(point, area) }))
      .sort((a, b) => a.km - b.km);
    if (nearest && nearest.km <= SAME_AREA_KM) return nearest.id;

    const [added] = await this.db
      .insert(localities)
      .values(point)
      .onConflictDoNothing()
      .returning({ id: localities.id });
    if (added) return added.id;
    const [existing] = await this.db
      .select({ id: localities.id })
      .from(localities)
      .where(
        and(eq(localities.city, point.city), eq(localities.name, point.name)),
      );
    return existing.id;
  }
}
