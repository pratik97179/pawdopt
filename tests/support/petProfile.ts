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
    photos: [],
    area: { name: "Indiranagar", city: "Bengaluru", lat: 12.97, lng: 77.64 },
    owner: {
      id: "33333333-3333-4333-8333-333333333333",
      name: "Sameer Khan",
      isFoster: true,
      rehomed: 3,
      bio: "",
      photoKey: null,
    },
    ...overrides,
  };
}
