import { describe, expect, it } from "vitest";
import { InMemoryDismissals } from "../../../../tests/support/InMemoryDismissals";
import { dismissPet } from "./DismissPet";

const PET = "7b6f2a52-1c1a-4f5e-9d4e-0a6f3a1b2c01";
const now = new Date("2026-12-09T00:00:00Z");
const adopter = { userId: "user-1", role: "adopter" as const };

describe("dismissPet", () => {
  it("stores a 30 day dismissal for an adopter", async () => {
    const dismissals = new InMemoryDismissals([PET]);

    const result = await dismissPet(
      { dismissals },
      adopter,
      { petId: PET },
      now,
    );

    expect(result).toEqual({ ok: true, value: { petId: PET, stored: true } });
    expect(dismissals.rows.get(`user-1:${PET}`)).toEqual(
      new Date("2027-01-08T00:00:00Z"),
    );
  });

  it("stops hiding the pet once the 30 days pass", async () => {
    const dismissals = new InMemoryDismissals([PET]);
    await dismissPet({ dismissals }, adopter, { petId: PET }, now);

    expect(await dismissals.activePetIds("user-1", now)).toEqual([PET]);
    expect(
      await dismissals.activePetIds("user-1", new Date("2027-01-09T00:00:00Z")),
    ).toEqual([]);
  });

  it("leaves storage to the caller for guests and other roles", async () => {
    const dismissals = new InMemoryDismissals([PET]);

    const guest = await dismissPet({ dismissals }, null, { petId: PET }, now);
    const staff = await dismissPet(
      { dismissals },
      { userId: "s", role: "shelter_staff" },
      { petId: PET },
      now,
    );

    expect(guest).toEqual({ ok: true, value: { petId: PET, stored: false } });
    expect(staff.ok && staff.value.stored).toBe(false);
    expect(dismissals.rows.size).toBe(0);
  });

  it("rejects a malformed pet id", async () => {
    const result = await dismissPet(
      { dismissals: new InMemoryDismissals() },
      adopter,
      { petId: "nope" },
      now,
    );
    expect(!result.ok && result.error.code).toBe("VALIDATION");
  });

  it("reports an unknown pet as NOT_FOUND", async () => {
    const result = await dismissPet(
      { dismissals: new InMemoryDismissals() },
      adopter,
      { petId: PET },
      now,
    );
    expect(!result.ok && result.error.code).toBe("NOT_FOUND");
  });
});
