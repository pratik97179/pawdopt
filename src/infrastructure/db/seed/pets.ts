import type { Transaction } from "../connection";
import { petPhotos, pets } from "../schema";
import { seedId } from "./ids";
import type { PhotoKey, SeedPhoto } from "./photos";
import { RIVERSIDE_PETS } from "./petsRiverside";
import { SECOND_SPRING_PETS } from "./petsSecondSpring";
import { WHISKER_HOUSE_PETS } from "./petsWhiskerHouse";
import type { PetSeed } from "./petTypes";
import type { ShelterSlug } from "./shelters";

export const PETS: readonly PetSeed[] = [
  ...RIVERSIDE_PETS,
  ...WHISKER_HOUSE_PETS,
  ...SECOND_SPRING_PETS,
];

const DAY_MS = 24 * 60 * 60 * 1000;

export const petId = (shelter: ShelterSlug, name: string) =>
  seedId("pet", shelter, name);

/**
 * Turns the compact seed record into a full available listing.
 * @param pet seed record
 * @param shelterId owning shelter
 * @param now seeding time, from which the waiting days are counted back
 * @returns the pets row
 */
function toRow(pet: PetSeed, shelterId: string, now: Date) {
  const { shelter, ageMonths, kids, cats, dogs, waitingDays, ...rest } = pet;
  const isDog = pet.species === "dog";
  return {
    id: petId(shelter, pet.name),
    shelterId,
    name: rest.name,
    species: rest.species,
    breed: rest.breed,
    sex: rest.sex,
    ageEstimateMonths: ageMonths,
    size: rest.size,
    weightKg: rest.weightKg,
    goodWithKids: kids,
    goodWithCats: cats,
    goodWithDogs: dogs,
    flatFriendly: rest.flatFriendly,
    maxAloneHours: rest.maxAloneHours,
    energy: rest.energy,
    exerciseHours: isDog ? rest.energy / 2 : 0.5,
    grooming: rest.grooming,
    houseTrained: ageMonths >= 12,
    neutered: ageMonths >= 6,
    vaccinated: true,
    microchipped: isDog,
    story: rest.story,
    feeInr: isDog ? 3500 : 2000,
    feeIncludes: "Vaccinations, deworming and sterilisation",
    status: "available" as const,
    listedAt: new Date(now.getTime() - waitingDays * DAY_MS),
  };
}

/**
 * Inserts the pets and their photos.
 * @param tx seed transaction
 * @param shelterIds shelter id by slug
 * @param photos stored photo by key
 * @param now seeding time
 * @returns when both tables are filled
 */
export async function seedPets(
  tx: Transaction,
  shelterIds: Map<ShelterSlug, string>,
  photos: Map<PhotoKey, SeedPhoto>,
  now: Date,
): Promise<void> {
  await tx
    .insert(pets)
    .values(PETS.map((p) => toRow(p, shelterIds.get(p.shelter)!, now)))
    .onConflictDoNothing();

  const photoRows = PETS.flatMap((pet) =>
    pet.photos.map((key, position) => ({
      ...photos.get(key)!,
      id: seedId("photo", pet.shelter, pet.name, position),
      petId: petId(pet.shelter, pet.name),
      position,
      alt: `${pet.name}, ${pet.breed.toLowerCase()}, photo ${position + 1}`,
    })),
  );
  await tx.insert(petPhotos).values(photoRows).onConflictDoNothing();
}
