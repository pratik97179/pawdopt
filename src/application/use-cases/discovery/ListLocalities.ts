import type {
  Locality,
  LocalityRepository,
} from "../../ports/LocalityRepository";

/**
 * Lists the areas an adopter can search from.
 * @param localities locality store
 * @returns every locality sorted by name
 */
export async function listLocalities(
  localities: LocalityRepository,
): Promise<readonly Locality[]> {
  const all = await localities.listAll();
  return [...all].sort((a, b) => a.name.localeCompare(b.name));
}
