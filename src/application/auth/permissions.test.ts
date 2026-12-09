import { describe, expect, it } from "vitest";
import {
  isOwnedPermission,
  PERMISSIONS,
  ROLE_PERMISSIONS,
} from "./permissions";

describe("ROLE_PERMISSIONS", () => {
  it("lets guests only read pets and shelters", () => {
    expect(ROLE_PERMISSIONS.guest).toEqual(["pet.read", "shelter.read"]);
  });

  it("gives adopters the adopter set and no shelter management", () => {
    expect(ROLE_PERMISSIONS.adopter).toEqual(
      expect.arrayContaining([
        "shortlist.manage",
        "application.create",
        "visit.bookOwn",
      ]),
    );
    expect(ROLE_PERMISSIONS.adopter).not.toContain("pet.manageOwnShelter");
  });

  it("gives shelter staff shelter management and no adopter actions", () => {
    expect(ROLE_PERMISSIONS.shelter_staff).toEqual(
      expect.arrayContaining([
        "shelter.manageOwn",
        "application.decideOwnShelter",
        "visitSlot.manageOwnShelter",
      ]),
    );
    expect(ROLE_PERMISSIONS.shelter_staff).not.toContain("application.create");
  });

  it("limits admin to verifying shelters plus public reads", () => {
    expect(ROLE_PERMISSIONS.admin).toEqual([
      "pet.read",
      "shelter.read",
      "shelter.verify",
    ]);
  });

  it("only references known permissions", () => {
    for (const list of Object.values(ROLE_PERMISSIONS)) {
      for (const permission of list) expect(PERMISSIONS).toContain(permission);
    }
  });

  it.each([
    ["application.readOwn", true],
    ["pet.manageOwnShelter", true],
    ["pet.read", false],
    ["shortlist.manage", false],
  ] as const)("marks %s owned=%s", (permission, owned) => {
    expect(isOwnedPermission(permission)).toBe(owned);
  });
});
