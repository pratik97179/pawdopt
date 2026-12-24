import type { Transaction } from "../connection";
import { petPhotos, pets } from "../schema";
import { seedId } from "./ids";
import type { PhotoKey, SeedPhoto } from "./photos";
import { INDIRANAGAR_PETS } from "./petsIndiranagar";
import { JAYANAGAR_PETS } from "./petsJayanagar";
import { KORAMANGALA_PETS } from "./petsKoramangala";
import type { PetSeed } from "./petTypes";
import type { TestUserKey } from "./users";

export const PETS: readonly PetSeed[] = [
  ...INDIRANAGAR_PETS,
  ...KORAMANGALA_PETS,
  ...JAYANAGAR_PETS,
];

const DAY_MS = 24 * 60 * 60 * 1000;

export const petId = (owner: TestUserKey, name: string) =>
  seedId("pet", owner, name);

/**
 * Turns the compact seed record into a full available listing.
 * @param pet seed record
 * @param ownerId the user listing it
 * @param now seeding time, from which the waiting days are counted back
 * @returns the pets row
 */
function toRow(pet: PetSeed, ownerId: string, now: Date) {
  const { owner, ageMonths, kids, cats, dogs, waitingDays, ...rest } = pet;
  const isDog = pet.species === "dog";
  return {
    id: petId(owner, pet.name),
    ownerId,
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
 * @param userIds user id by test account
 * @param photos stored photo by key
 * @param now seeding time
 * @returns when both tables are filled
 */
export async function seedPets(
  tx: Transaction,
  userIds: Record<TestUserKey, string>,
  photos: Map<PhotoKey, SeedPhoto>,
  now: Date,
): Promise<void> {
  await tx
    .insert(pets)
    .values(PETS.map((p) => toRow(p, userIds[p.owner], now)))
    .onConflictDoNothing();

  const photoRows = PETS.flatMap((pet) =>
    pet.photos.map((key, position) => ({
      ...photos.get(key)!,
      id: seedId("photo", pet.owner, pet.name, position),
      petId: petId(pet.owner, pet.name),
      position,
      alt: `${pet.name}, ${pet.breed.toLowerCase()}, photo ${position + 1}`,
    })),
  );
  await tx.insert(petPhotos).values(photoRows).onConflictDoNothing();
}
