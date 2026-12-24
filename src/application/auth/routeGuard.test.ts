import { describe, expect, it } from "vitest";
import type { Actor } from "../Actor";
import { decideRoute } from "./routeGuard";

const member: Actor = { userId: "a", role: "member" };
const admin: Actor = { userId: "x", role: "admin" };
const fresh: Actor = { userId: "n", role: null };
const allow = { kind: "allow" };
const to = (path: string) => ({ kind: "redirect", to: path });

describe("decideRoute", () => {
  it.each([
    "/",
    "/pets",
    "/pets/abc",
    "/map",
    "/sign-in",
    "/legal/terms",
    "/dev/design-system",
  ])("lets everyone open public %s", (path) => {
    for (const actor of [null, member, admin]) {
      expect(decideRoute(actor, path)).toEqual(allow);
    }
  });

  it.each([
    ["/shortlist", "/sign-in?next=%2Fshortlist"],
    [
      "/pets/abc/apply?action=submit",
      "/sign-in?next=%2Fpets%2Fabc%2Fapply%3Faction%3Dsubmit",
    ],
    ["/welcome", "/sign-in?next=%2Fwelcome"],
  ])("sends a guest from %s to sign-in", (path, target) => {
    expect(decideRoute(null, path)).toEqual(to(target));
  });

  it("sends a signed-in user without a role to /welcome with next", () => {
    expect(decideRoute(fresh, "/applications")).toEqual(
      to("/welcome?next=%2Fapplications"),
    );
    expect(decideRoute(fresh, "/")).toEqual(to("/welcome?next=%2F"));
    expect(decideRoute(fresh, "/pets?species=dog")).toEqual(
      to("/welcome?next=%2Fpets%3Fspecies%3Ddog"),
    );
  });

  it("keeps the original next when a user without a role opens /sign-in", () => {
    expect(decideRoute(fresh, "/sign-in?next=%2Fshortlist")).toEqual(
      to("/welcome?next=%2Fshortlist"),
    );
    expect(decideRoute(fresh, "/sign-in")).toEqual(to("/welcome?next=%2F"));
  });

  it.each(["/welcome", "/legal/terms", "/dev/design-system"])(
    "lets a user without a role open %s",
    (path) => {
      expect(decideRoute(fresh, path)).toEqual(allow);
    },
  );

  it("lets every signed-in role open /settings and sends guests to sign-in", () => {
    for (const actor of [member, admin]) {
      expect(decideRoute(actor, "/settings")).toEqual(allow);
    }
    expect(decideRoute(fresh, "/settings")).toEqual(
      to("/welcome?next=%2Fsettings"),
    );
    expect(decideRoute(null, "/settings")).toEqual(
      to("/sign-in?next=%2Fsettings"),
    );
  });

  it("lets members open member routes and keeps admins out", () => {
    for (const path of ["/shortlist", "/applications", "/pets/abc/apply"]) {
      expect(decideRoute(member, path)).toEqual(allow);
      expect(decideRoute(admin, path)).toEqual(to("/"));
    }
  });

  it("sends users who are already set up away from /welcome", () => {
    expect(decideRoute(member, "/welcome")).toEqual(to("/"));
    expect(decideRoute(admin, "/welcome")).toEqual(to("/"));
  });

  it("does not treat lookalike paths as guarded", () => {
    expect(decideRoute(null, "/shortlisted")).toEqual(allow);
    expect(decideRoute(null, "/pets/abc")).toEqual(allow);
  });
});
