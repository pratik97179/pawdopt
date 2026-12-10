import { describe, expect, it } from "vitest";
import { InMemoryAdopterProfiles } from "../../../../tests/support/InMemoryAdopterProfiles";
import { loadMatchCriteria } from "./LoadMatchCriteria";
import { saveMatchCriteria } from "./SaveMatchCriteria";

const answers = { home: "house", household: "kids", away: "most_of_day" };
const place = { name: "Indiranagar", lat: 12.97, lng: 77.64 };
const adopter = { userId: "u1", role: "adopter" } as const;

describe("saveMatchCriteria", () => {
  it("stores an adopter's answers and loads them back", async () => {
    const profiles = new InMemoryAdopterProfiles();

    const result = await saveMatchCriteria(
      { profiles },
      adopter,
      answers,
    );

    expect(result).toEqual({ ok: true, value: { answers, stored: true } });
    expect(await loadMatchCriteria(profiles, adopter)).toEqual(answers);
  });

  it("stores the place and radius with the answers", async () => {
    const profiles = new InMemoryAdopterProfiles();
    const selection = { ...answers, place, radiusKm: 13 };

    const result = await saveMatchCriteria(
      { profiles },
      adopter,
      selection,
    );

    expect(result).toEqual({
      ok: true,
      value: { answers: selection, stored: true },
    });
    expect(await loadMatchCriteria(profiles, adopter)).toEqual(selection);
  });

  it("validates but does not store for guests and other roles", async () => {
    const profiles = new InMemoryAdopterProfiles();
    for (const actor of [
      null,
      { userId: "s1", role: "shelter_staff" } as const,
    ]) {
      const result = await saveMatchCriteria(
        { profiles },
        actor,
        answers,
      );
      expect(result).toEqual({ ok: true, value: { answers, stored: false } });
    }
    expect(profiles.saved.size).toBe(0);
  });

  it.each([
    { ...answers, home: "castle" },
    { ...answers, household: "" },
    { home: "flat" },
    { ...answers, radiusKm: 31 },
    { ...answers, radiusKm: -1 },
    { ...answers, radiusKm: 2.5 },
    { ...answers, place: { name: "", lat: 12.97, lng: 77.64 } },
    { ...answers, place: { name: "Indiranagar", lat: 95, lng: 77.64 } },
    null,
  ])("returns VALIDATION for %j", async (input) => {
    const profiles = new InMemoryAdopterProfiles();
    const result = await saveMatchCriteria(
      { profiles },
      adopter,
      input,
    );
    expect(result).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
    expect(profiles.saved.size).toBe(0);
  });
});

describe("loadMatchCriteria", () => {
  it("returns null for guests, missing rows and corrupt data", async () => {
    const profiles = new InMemoryAdopterProfiles();
    expect(await loadMatchCriteria(profiles, null)).toBeNull();
    expect(await loadMatchCriteria(profiles, adopter)).toBeNull();
    profiles.saved.set("u1", { home: "castle" });
    expect(await loadMatchCriteria(profiles, adopter)).toBeNull();
  });
});
