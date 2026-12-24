import { asc } from "drizzle-orm";
import type { Area, AreaRepository } from "@/application/ports/AreaRepository";
import type { Database } from "../connection";
import { localities } from "../schema";

export class DrizzleAreaRepository implements AreaRepository {
  constructor(private readonly db: Database) {}

  all(): Promise<readonly Area[]> {
    return this.db
      .select({ id: localities.id, name: localities.name })
      .from(localities)
      .orderBy(asc(localities.name));
  }
}
