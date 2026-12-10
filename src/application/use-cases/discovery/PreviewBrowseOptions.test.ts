import { describe, expect, it } from "vitest";
import { InMemoryPets } from "../../../../tests/support/InMemoryDiscovery";
import { pet as traits } from "@/domain/matching/fixtures";
import type { MatchCandidate } from "../../ports/PetRepository";
import { previewBrowseOptions } from "./PreviewBrowseOptions";

const candidate = (id: string, ageMonths: number, photo: string | null): MatchCandidate => ({
  pet: {
    id,
    name: id,
    species: "dog",
    breed: "Indie",
    ageMonths,
    shelterName: "Riverside",
    maxAloneHours: 8,
    photo: photo ? { pathBase: photo, alt: id } : null,
  },
  traits: traits({ waitingDays: ageMonths }),
});

const deps = {
  pets: new InMemoryPets([
    candidate("pup", 6, "/seed/pup"),
    candidate("young", 20, "/seed/young"),
    candidate("young2", 30, null),
  ]),
};

describe("previewBrowseOptions", () => {
  it("counts each choice and offers its pets' photos in order", async () => {
    const previews = await previewBrowseOptions(deps, {}, [
      { age: "baby" },
      { age: "young" },
      { age: "senior" },
    ]);

    expect(previews.map((p) => p.total)).toEqual([1, 2, 0]);
    expect(previews[0]?.photos.map((p) => p.pathBase)).toEqual(["/seed/pup"]);
    expect(previews[1]?.photos.map((p) => p.pathBase)).toEqual(["/seed/young"]);
    expect(previews[2]?.photos).toEqual([]);
  });

  it("keeps the other filters in the query and ignores its cursor", async () => {
    const [preview] = await previewBrowseOptions(
      deps,
      { age: "young", cursor: "stale" },
      [{ species: "dog" }],
    );

    expect(preview?.total).toBe(2);
  });
});
