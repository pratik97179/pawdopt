import { and, asc, count, eq } from "drizzle-orm";
import type { PetProfile } from "@/application/ports/PetRepository";
import type { Database } from "../connection";
import { localities, petPhotos, pets, shelters } from "../schema";
import { ageInMonths, waitingDaysSql } from "./petColumns";

/**
 * Reads one pet with its shelter, its photos in order and the shelter's adoption count.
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
      shelter: shelters,
      locality: localities.name,
    })
    .from(pets)
    .innerJoin(shelters, eq(shelters.id, pets.shelterId))
    .innerJoin(localities, eq(localities.id, shelters.localityId))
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
      .where(
        and(eq(pets.shelterId, row.shelter.id), eq(pets.status, "adopted")),
      ),
  ]);

  const { pet, shelter } = row;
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
    feeInr: pet.feeInr,
    feeIncludes: pet.feeIncludes,
    photos,
    shelter: {
      slug: shelter.slug,
      name: shelter.name,
      locality: row.locality,
      lat: shelter.lat,
      lng: shelter.lng,
      verified: shelter.status === "verified",
      logoPath: shelter.logoPath,
      typicalReplyHours: shelter.typicalReplyHours,
      adoptions: adopted.total,
    },
  };
}
