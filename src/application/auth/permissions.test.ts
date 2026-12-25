import { describe, expect, it } from "vitest";
import {
  isOwnedPermission,
  PERMISSIONS,
  ROLE_PERMISSIONS,
} from "./permissions";

describe("ROLE_PERMISSIONS", () => {
  it("lets guests and admins only read pets", () => {
    expect(ROLE_PERMISSIONS.guest).toEqual(["pet.read"]);
    expect(ROLE_PERMISSIONS.admin).toEqual(["pet.read"]);
  });

  it("lets a member both adopt and list pets", () => {
    expect(ROLE_PERMISSIONS.member).toEqual(
      expect.arrayContaining([
        "application.create",
        "pet.manageOwn",
        "application.decideOwnPet",
      ]),
    );
  });

  it("only references known permissions", () => {
    for (const list of Object.values(ROLE_PERMISSIONS)) {
      for (const permission of list) expect(PERMISSIONS).toContain(permission);
    }
  });

  it.each([
    ["application.readOwn", true],
    ["application.decideOwnPet", true],
    ["pet.read", false],
    ["shortlist.manage", false],
  ] as const)("marks %s owned=%s", (permission, owned) => {
    expect(isOwnedPermission(permission)).toBe(owned);
  });
});
