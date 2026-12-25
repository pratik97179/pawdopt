import { and, desc, eq } from "drizzle-orm";
import type {
  ListingRepository,
  NewListing,
  OwnListing,
} from "@/application/ports/ListingRepository";
import type { PetStatus } from "@/domain/pet/Pet";
import type { Database } from "../connection";
import { petPhotos, pets } from "../schema";
import { ageInMonths, waitingDaysSql } from "./petColumns";

export class DrizzleListingRepository implements ListingRepository {
  constructor(private readonly db: Database) {}

  create({ photos, ageMonths, ...pet }: NewListing): Promise<string> {
    return this.db.transaction(async (tx) => {
      const [{ id }] = await tx
        .insert(pets)
        .values({
          ...pet,
          ageEstimateMonths: ageMonths,
          feeInr: 0,
          status: "available",
          listedAt: new Date(),
        })
        .returning({ id: pets.id });
      await tx
        .insert(petPhotos)
        .values(photos.map((photo, position) => ({ ...photo, petId: id, position })));
      return id;
    });
  }

  async ownedBy(ownerId: string): Promise<readonly OwnListing[]> {
    const rows = await this.db
      .select({
        id: pets.id,
        name: pets.name,
        breed: pets.breed,
        ageEstimateMonths: pets.ageEstimateMonths,
        birthDate: pets.birthDate,
        status: pets.status,
        waitingDays: waitingDaysSql,
        photoBase: petPhotos.pathBase,
        photoAlt: petPhotos.alt,
      })
      .from(pets)
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(eq(pets.ownerId, ownerId))
      .orderBy(desc(pets.createdAt), pets.id);
    return rows.map(
      ({ ageEstimateMonths, birthDate, photoBase, photoAlt, ...row }) => ({
        ...row,
        ageMonths: ageInMonths(ageEstimateMonths, birthDate),
        photo: photoBase
          ? { pathBase: photoBase, alt: photoAlt ?? row.name }
          : null,
      }),
    );
  }

  async setStatus(
    ownerId: string,
    petId: string,
    status: PetStatus,
  ): Promise<boolean> {
    const now = new Date();
    const updated = await this.db
      .update(pets)
      .set({
        status,
        adoptedAt: status === "adopted" ? now : null,
        updatedAt: now,
      })
      .where(and(eq(pets.id, petId), eq(pets.ownerId, ownerId)))
      .returning({ id: pets.id });
    return updated.length === 1;
  }
}
