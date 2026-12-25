import { getDb } from "@/infrastructure/db/client";
import { DrizzlePetAreaRepository } from "@/infrastructure/db/repositories/DrizzlePetAreaRepository";

/**
 * Lists the neighbourhoods with pets waiting, for the map.
 * @returns each neighbourhood with its pet count and a few photos
 */
export function listPetAreas() {
  return new DrizzlePetAreaRepository(getDb()).findForMap();
}
