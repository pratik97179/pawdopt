import type { PetProfile } from "@/application/ports/PetRepository";

/** A complete, available pet; override the fields a test cares about. */
export function petProfile(overrides: Partial<PetProfile> = {}): PetProfile {
  return {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Juniper",
    species: "dog",
    breed: "Golden retriever",
    sex: "female",
    neutered: true,
    ageMonths: 72,
    weightKg: 28,
    status: "available",
    waitingDays: 94,
    goodWithKids: "yes",
    goodWithCats: "unknown",
    goodWithDogs: "yes",
    flatFriendly: true,
    maxAloneHours: 4,
    energy: 3,
    exerciseHours: 1.5,
    grooming: "weekly",
    houseTrained: true,
    vaccinated: true,
    microchipped: true,
    story: "Juniper leans on your legs.",
    feeInr: 3500,
    feeIncludes: "Vaccinations, microchip and spay.",
    photos: [],
    shelter: {
      slug: "riverside-paws",
      name: "Riverside Paws Rescue",
      locality: "Indiranagar",
      lat: 12.97,
      lng: 77.64,
      verified: true,
      logoPath: null,
      typicalReplyHours: 48,
      adoptions: 312,
    },
    ...overrides,
  };
}
