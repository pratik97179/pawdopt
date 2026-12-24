import { describe, expect, it } from "vitest";
import type { Actor } from "../Actor";
import { can } from "./policies";

const member: Actor = { userId: "u1", role: "member" };
const admin: Actor = { userId: "u2", role: "admin" };
const fresh: Actor = { userId: "u3", role: null };

describe("can", () => {
  it("treats a null actor as a guest", () => {
    expect(can(null, "pet.read")).toBe(true);
    expect(can(null, "shortlist.manage")).toBe(false);
  });

  it("treats an actor without a role as a guest", () => {
    expect(can(fresh, "pet.read")).toBe(true);
    expect(can(fresh, "application.create")).toBe(false);
  });

  it("checks the role's permission", () => {
    expect(can(member, "application.create")).toBe(true);
    expect(can(admin, "application.create")).toBe(false);
  });

  it("asks the ownership callback for Own permissions", () => {
    const owns = (id: string) => ({ isOwnedBy: (a: Actor) => a.userId === id });
    expect(can(member, "application.readOwn", owns("u1"))).toBe(true);
    expect(can(member, "application.readOwn", owns("someone-else"))).toBe(
      false,
    );
  });

  it("denies an Own permission when the resource has no ownership callback", () => {
    expect(can(member, "application.readOwn", {})).toBe(false);
  });

  it("does not call the callback when the role lacks the permission", () => {
    let called = false;
    const resource = { isOwnedBy: () => ((called = true), true) };
    expect(can(admin, "application.readOwn", resource)).toBe(false);
    expect(called).toBe(false);
  });

  it("ignores the resource for permissions that are not owned", () => {
    expect(can(member, "pet.read", { isOwnedBy: () => false })).toBe(true);
  });
});
