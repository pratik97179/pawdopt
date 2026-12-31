import { getDb } from "@/infrastructure/db/client";
import { DrizzlePetAreaRepository } from "@/infrastructure/db/repositories/DrizzlePetAreaRepository";
import { shareListedPets } from "./sharedPets";

/**
 * Lists the neighbourhoods with pets waiting, for the map.
 * @returns each neighbourhood with its pet count and a few photos
 */
export function listPetAreas() {
  return shareListedPets("areas", () =>
    new DrizzlePetAreaRepository(getDb()).findForMap(),
  )();
}
