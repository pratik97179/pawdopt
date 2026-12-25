import { describe, expect, it } from "vitest";
import { InMemoryPets } from "../../../../tests/support/InMemoryDiscovery";
import { petProfile } from "../../../../tests/support/petProfile";
import { getPetProfile } from "./GetPetProfile";

function load(pet = petProfile(), petId: string = pet.id) {
  const pets = new InMemoryPets([], [pet]);
  return getPetProfile({ pets }, { petId });
}

describe("getPetProfile", () => {
  it.each(["available", "reserved", "adopted"] as const)(
    "shows a pet that is %s",
    async (status) => {
      const result = await load(petProfile({ status }));
      expect(result.ok).toBe(true);
    },
  );

  it.each(["draft", "archived"] as const)("hides a %s pet", async (status) => {
    const result = await load(petProfile({ status }));
    expect(!result.ok && result.error.code).toBe("NOT_FOUND");
  });

  it.each(["11111111-1111-4111-8111-111111111111", "juniper"])(
    "reads %s as not found",
    async (petId) => {
      const result = await load(petProfile(), petId);
      expect(!result.ok && result.error.code).toBe("NOT_FOUND");
    },
  );

  it("gives reasons when the pet fits the saved answers", async () => {
    const pet = petProfile();
    const result = await getPetProfile(
      { pets: new InMemoryPets([], [pet]) },
      { petId: pet.id },
      { home: "flat", household: "kids", away: "few_hours", place: pet.area },
    );
    expect(result.ok && result.value.fitReasons).toContain("Good with kids");
  });

  it("gives no reasons when the pet does not fit", async () => {
    const pet = petProfile({ flatFriendly: false });
    const result = await getPetProfile(
      { pets: new InMemoryPets([], [pet]) },
      { petId: pet.id },
      { home: "flat", household: "adults", away: "few_hours", place: pet.area },
    );
    expect(result.ok && result.value.fitReasons).toEqual([]);
  });
});
