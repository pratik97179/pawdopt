import { and, desc, eq, ne } from "drizzle-orm";
import type {
  MapShelter,
  ShelterRepository,
} from "@/application/ports/ShelterRepository";
import type { Database } from "../connection";
import { localities, petPhotos, pets, shelters } from "../schema";

/** Pet photos a map pin and its card show per shelter. */
const PHOTOS_PER_SHELTER = 3;

export class DrizzleShelterRepository implements ShelterRepository {
  constructor(private readonly db: Database) {}

  async findForMap(): Promise<readonly MapShelter[]> {
    const [rows, listed] = await Promise.all([
      this.db
        .select({
          id: shelters.id,
          name: shelters.name,
          lat: shelters.lat,
          lng: shelters.lng,
          area: localities.name,
          about: shelters.about,
          status: shelters.status,
        })
        .from(shelters)
        .innerJoin(localities, eq(localities.id, shelters.localityId))
        .where(ne(shelters.status, "suspended")),
      this.db
        .select({
          shelterId: pets.shelterId,
          pathBase: petPhotos.pathBase,
          alt: petPhotos.alt,
        })
        .from(pets)
        .innerJoin(shelters, eq(shelters.id, pets.shelterId))
        .leftJoin(
          petPhotos,
          and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
        )
        .where(
          and(eq(pets.status, "available"), eq(shelters.status, "verified")),
        )
        .orderBy(desc(pets.listedAt), pets.id),
    ]);

    return rows.map(({ status, ...shelter }) => {
      const own = listed.filter((pet) => pet.shelterId === shelter.id);
      return {
        ...shelter,
        verified: status === "verified",
        petCount: own.length,
        photos: own
          .flatMap(({ pathBase, alt }) => (pathBase ? [{ pathBase, alt: alt ?? "" }] : []))
          .slice(0, PHOTOS_PER_SHELTER),
      };
    });
  }
}
