import { describe, expect, it } from "vitest";
import type { Actor } from "../Actor";
import { decideRoute } from "./routeGuard";

const adopter: Actor = { userId: "a", role: "adopter" };
const staff: Actor = { userId: "s", role: "shelter_staff" };
const admin: Actor = { userId: "x", role: "admin" };
const fresh: Actor = { userId: "n", role: null };
const allow = { kind: "allow" };
const to = (path: string) => ({ kind: "redirect", to: path });

describe("decideRoute", () => {
  it.each([
    "/",
    "/pets",
    "/pets/abc",
    "/shelters",
    "/sign-in",
    "/legal/terms",
    "/dev/design-system",
  ])("lets everyone open public %s", (path) => {
    for (const actor of [null, fresh, adopter, staff, admin]) {
      expect(decideRoute(actor, path)).toEqual(allow);
    }
  });

  it.each([
    ["/shortlist", "/sign-in?next=%2Fshortlist"],
    [
      "/pets/abc/apply?action=submit",
      "/sign-in?next=%2Fpets%2Fabc%2Fapply%3Faction%3Dsubmit",
    ],
    ["/shelter/pets", "/sign-in?next=%2Fshelter%2Fpets"],
    ["/welcome", "/sign-in?next=%2Fwelcome"],
  ])("sends a guest from %s to sign-in", (path, target) => {
    expect(decideRoute(null, path)).toEqual(to(target));
  });

  it("sends a signed-in user without a role to /welcome with next", () => {
    expect(decideRoute(fresh, "/applications")).toEqual(
      to("/welcome?next=%2Fapplications"),
    );
    expect(decideRoute(fresh, "/shelter")).toEqual(
      to("/welcome?next=%2Fshelter"),
    );
    expect(decideRoute(fresh, "/welcome")).toEqual(allow);
  });

  it("lets every signed-in role open /settings and sends guests to sign-in", () => {
    for (const actor of [adopter, staff, admin]) {
      expect(decideRoute(actor, "/settings")).toEqual(allow);
    }
    expect(decideRoute(fresh, "/settings")).toEqual(
      to("/welcome?next=%2Fsettings"),
    );
    expect(decideRoute(null, "/settings")).toEqual(
      to("/sign-in?next=%2Fsettings"),
    );
  });

  it("keeps adopters out of /shelter", () => {
    expect(decideRoute(adopter, "/shelter/register")).toEqual(to("/"));
    expect(decideRoute(adopter, "/shortlist")).toEqual(allow);
    expect(decideRoute(adopter, "/pets/abc/apply")).toEqual(allow);
  });

  it("keeps shelter staff out of adopter routes", () => {
    expect(decideRoute(staff, "/applications")).toEqual(to("/shelter"));
    expect(decideRoute(staff, "/shelter/pets")).toEqual(allow);
    expect(decideRoute(staff, "/shelter")).toEqual(allow);
  });

  it("sends users who already have a role away from /welcome", () => {
    expect(decideRoute(adopter, "/welcome")).toEqual(to("/"));
    expect(decideRoute(staff, "/welcome")).toEqual(to("/shelter"));
  });

  it("does not let admins into adopter or shelter areas", () => {
    expect(decideRoute(admin, "/shortlist")).toEqual(to("/"));
    expect(decideRoute(admin, "/shelter")).toEqual(to("/"));
  });

  it("does not treat lookalike paths as guarded", () => {
    expect(decideRoute(null, "/shelters")).toEqual(allow);
    expect(decideRoute(null, "/shelter-stories")).toEqual(allow);
    expect(decideRoute(null, "/pets/abc")).toEqual(allow);
  });
});
