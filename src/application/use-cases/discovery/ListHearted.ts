import type { GeoPoint } from "@/domain/geo/haversine";
import type { Actor } from "../../Actor";
import type { MatchCandidate, PetRepository } from "../../ports/PetRepository";
import type { ShortlistRepository } from "../../ports/ShortlistRepository";

type Deps = Readonly<{ pets: PetRepository; shortlist: ShortlistRepository }>;

/**
 * Lists the pets a viewer has hearted that are still listed.
 * @param deps pet and shortlist stores
 * @param actor the signed-in user, or null for a guest
 * @param remembered ids hearted in this browser before signing in
 * @param origin the point distances are measured from
 * @returns the pets, first hearted first
 */
export async function listHearted(
  { pets, shortlist }: Deps,
  actor: Actor | null,
  remembered: readonly string[],
  origin: GeoPoint,
): Promise<readonly MatchCandidate[]> {
  const stored =
    actor?.role === "member" ? await shortlist.petIds(actor.userId) : [];
  const ids = [...new Set([...stored, ...remembered])];
  if (ids.length === 0) return [];
  const found = await pets.findListed(ids, origin);
  const byId = new Map(found.map((one) => [one.pet.id, one]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
