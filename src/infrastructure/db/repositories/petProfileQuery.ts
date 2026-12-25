import { and, asc, count, eq } from "drizzle-orm";
import type { PetProfile } from "@/application/ports/PetRepository";
import type { Database } from "../connection";
import { localities, petPhotos, pets, users } from "../schema";
import { ageInMonths, waitingDaysSql } from "./petColumns";

/**
 * Reads one pet with its owner, its photos in order and how many pets the owner has rehomed.
 * @param db database handle
 * @param id the pet id
 * @returns the profile, or null when no pet has the id
 */
export async function findPetProfile(
  db: Database,
  id: string,
): Promise<PetProfile | null> {
  const [row] = await db
    .select({
      pet: pets,
      waitingDays: waitingDaysSql,
      owner: {
        id: users.id,
        name: users.name,
        isFoster: users.isFoster,
        bio: users.bio,
        photoKey: users.photoKey,
      },
      area: {
        name: localities.name,
        city: localities.city,
        lat: localities.lat,
        lng: localities.lng,
      },
    })
    .from(pets)
    .innerJoin(users, eq(users.id, pets.ownerId))
    .innerJoin(localities, eq(localities.id, users.localityId))
    .where(eq(pets.id, id));
  if (!row) return null;

  const [photos, [adopted]] = await Promise.all([
    db
      .select({
        pathBase: petPhotos.pathBase,
        alt: petPhotos.alt,
        width: petPhotos.width,
        height: petPhotos.height,
      })
      .from(petPhotos)
      .where(eq(petPhotos.petId, id))
      .orderBy(asc(petPhotos.position)),
    db
      .select({ total: count() })
      .from(pets)
      .where(and(eq(pets.ownerId, row.owner.id), eq(pets.status, "adopted"))),
  ]);

  const { pet, owner, area } = row;
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    sex: pet.sex,
    neutered: pet.neutered,
    ageMonths: ageInMonths(pet.ageEstimateMonths, pet.birthDate),
    weightKg: pet.weightKg,
    status: pet.status,
    waitingDays: row.waitingDays,
    goodWithKids: pet.goodWithKids,
    goodWithCats: pet.goodWithCats,
    goodWithDogs: pet.goodWithDogs,
    flatFriendly: pet.flatFriendly,
    maxAloneHours: pet.maxAloneHours,
    energy: pet.energy,
    exerciseHours: pet.exerciseHours,
    grooming: pet.grooming,
    houseTrained: pet.houseTrained,
    vaccinated: pet.vaccinated,
    microchipped: pet.microchipped,
    story: pet.story,
    photos,
    area,
    owner: {
      id: owner.id,
      name: owner.name ?? "A Pawdopt member",
      isFoster: owner.isFoster,
      rehomed: adopted.total,
      bio: owner.bio,
      photoKey: owner.photoKey,
    },
  };
}
