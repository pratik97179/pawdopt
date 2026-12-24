import { and, desc, eq } from "drizzle-orm";
import type {
  PetArea,
  PetAreaRepository,
} from "@/application/ports/PetAreaRepository";
import type { Database } from "../connection";
import { localities, petPhotos, pets, users } from "../schema";

/** Pet photos a map pin and its card show per neighbourhood. */
const PHOTOS_PER_AREA = 3;

export class DrizzlePetAreaRepository implements PetAreaRepository {
  constructor(private readonly db: Database) {}

  async findForMap(): Promise<readonly PetArea[]> {
    const rows = await this.db
      .select({
        id: localities.id,
        name: localities.name,
        lat: localities.lat,
        lng: localities.lng,
        pathBase: petPhotos.pathBase,
        alt: petPhotos.alt,
      })
      .from(pets)
      .innerJoin(users, eq(users.id, pets.ownerId))
      .innerJoin(localities, eq(localities.id, users.localityId))
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(eq(pets.status, "available"))
      .orderBy(desc(pets.listedAt), pets.id);

    const areas = new Map<string, PetArea>();
    for (const { pathBase, alt, ...area } of rows) {
      const { petCount, photos } = areas.get(area.id) ?? {
        petCount: 0,
        photos: [],
      };
      areas.set(area.id, {
        ...area,
        petCount: petCount + 1,
        photos:
          pathBase && photos.length < PHOTOS_PER_AREA
            ? [...photos, { pathBase, alt: alt ?? "" }]
            : photos,
      });
    }
    return [...areas.values()];
  }
}
