import { describe, expect, it } from "vitest";
import { InMemoryPets } from "../../../../tests/support/InMemoryDiscovery";
import { pet as traits } from "@/domain/matching/fixtures";
import type { MatchCandidate } from "../../ports/PetRepository";
import { previewBrowseOptions } from "./PreviewBrowseOptions";

const candidate = (id: string, ageMonths: number): MatchCandidate => ({
  pet: {
    id,
    name: id,
    species: "dog",
    breed: "Indie",
    sex: "female",
    ageMonths,
    maxAloneHours: 8,
    photo: null,
  },
  traits: traits({ waitingDays: ageMonths }),
});

const deps = {
  pets: new InMemoryPets([
    candidate("pup", 6),
    candidate("young", 20),
    candidate("young2", 30),
  ]),
};

describe("previewBrowseOptions", () => {
  it("counts each choice in order", async () => {
    const previews = await previewBrowseOptions(deps, {}, [
      { age: "baby" },
      { age: "young" },
      { age: "senior" },
    ]);

    expect(previews).toEqual([1, 2, 0]);
  });

  it("keeps the other filters in the query and ignores its cursor", async () => {
    const [preview] = await previewBrowseOptions(
      deps,
      { age: "young", cursor: "stale" },
      [{ species: "dog" }],
    );

    expect(preview).toBe(2);
  });
});
