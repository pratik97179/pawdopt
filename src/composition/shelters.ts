import { getDb } from "@/infrastructure/db/client";
import { DrizzleShelterRepository } from "@/infrastructure/db/repositories/DrizzleShelterRepository";

/**
 * Lists the shelters on Pawdopt for the map, with their pet counts and photos.
 * @returns every shelter that is not suspended
 */
export function listMapShelters() {
  return new DrizzleShelterRepository(getDb()).findForMap();
}
