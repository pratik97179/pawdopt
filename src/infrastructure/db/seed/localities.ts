import { sql } from "drizzle-orm";
import type { Transaction } from "../connection";
import { localities } from "../schema";
import { seedId } from "./ids";

const CITY = "Bengaluru";

const COORDINATES = {
  Indiranagar: [12.971891, 77.641154],
  Koramangala: [12.935192, 77.62448],
  "HSR Layout": [12.9116, 77.6473],
  Whitefield: [12.9698, 77.75],
  Jayanagar: [12.925, 77.5938],
  "JP Nagar": [12.9063, 77.5857],
  Malleshwaram: [13.0035, 77.5647],
  Hebbal: [13.0358, 77.597],
  Marathahalli: [12.9591, 77.6974],
  Banashankari: [12.9255, 77.5468],
  "BTM Layout": [12.9166, 77.6101],
  Yelahanka: [13.1007, 77.5963],
} as const;

export type LocalityName = keyof typeof COORDINATES;

/**
 * Inserts the Bengaluru localities.
 * @param tx seed transaction
 * @returns locality id by name
 */
export async function seedLocalities(tx: Transaction) {
  const rows = Object.entries(COORDINATES).map(([name, [lat, lng]]) => ({
    id: seedId("locality", CITY, name),
    name,
    city: CITY,
    lat,
    lng,
  }));
  const saved = await tx
    .insert(localities)
    .values(rows)
    // A no-op update, so rows that already exist are returned too.
    .onConflictDoUpdate({
      target: [localities.city, localities.name],
      set: { name: sql`excluded.name` },
    })
    .returning({ id: localities.id, name: localities.name });
  return new Map(saved.map((row) => [row.name as LocalityName, row.id]));
}
