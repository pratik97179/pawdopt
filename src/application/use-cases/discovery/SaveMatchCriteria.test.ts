import { describe, expect, it } from "vitest";
import { InMemoryAdopterProfiles } from "../../../../tests/support/InMemoryAdopterProfiles";
import { InMemoryLocalities } from "../../../../tests/support/InMemoryDiscovery";
import { loadMatchCriteria } from "./LoadMatchCriteria";
import { saveMatchCriteria } from "./SaveMatchCriteria";

const answers = { home: "house", household: "kids", away: "most_of_day" };
const area = {
  id: "7b6f2a52-1c1a-4f5e-9d4e-0a6f3a1b2c01",
  name: "Indiranagar",
  lat: 12.97,
  lng: 77.64,
};
const localities = new InMemoryLocalities([area]);
const adopter = { userId: "u1", role: "adopter" } as const;

describe("saveMatchCriteria", () => {
  it("stores an adopter's answers and loads them back", async () => {
    const profiles = new InMemoryAdopterProfiles();

    const result = await saveMatchCriteria(
      { profiles, localities },
      adopter,
      answers,
    );

    expect(result).toEqual({ ok: true, value: { answers, stored: true } });
    expect(await loadMatchCriteria(profiles, adopter)).toEqual(answers);
  });

  it("stores the area and radius with the answers", async () => {
    const profiles = new InMemoryAdopterProfiles();
    const selection = { ...answers, localityId: area.id, radiusKm: 25 };

    const result = await saveMatchCriteria(
      { profiles, localities },
      adopter,
      selection,
    );

    expect(result).toEqual({
      ok: true,
      value: { answers: selection, stored: true },
    });
    expect(await loadMatchCriteria(profiles, adopter)).toEqual(selection);
  });

  it("returns NOT_FOUND for an unknown area and stores nothing", async () => {
    const profiles = new InMemoryAdopterProfiles();
    const result = await saveMatchCriteria({ profiles, localities }, adopter, {
      ...answers,
      localityId: "11111111-1111-4111-8111-111111111111",
    });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
    expect(profiles.saved.size).toBe(0);
  });

  it("validates but does not store for guests and other roles", async () => {
    const profiles = new InMemoryAdopterProfiles();
    for (const actor of [
      null,
      { userId: "s1", role: "shelter_staff" } as const,
    ]) {
      const result = await saveMatchCriteria(
        { profiles, localities },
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
    { ...answers, radiusKm: 7 },
    { ...answers, localityId: "not-a-uuid" },
    null,
  ])("returns VALIDATION for %j", async (input) => {
    const profiles = new InMemoryAdopterProfiles();
    const result = await saveMatchCriteria(
      { profiles, localities },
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
