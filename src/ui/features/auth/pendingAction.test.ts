import { describe, expect, it } from "vitest";
import {
  parsePendingAction,
  signInUrlFor,
  withPendingAction,
} from "./pendingAction";

describe("pending action", () => {
  it("adds the action to the path", () => {
    expect(withPendingAction("/pets/abc", "shortlist")).toBe(
      "/pets/abc?action=shortlist",
    );
  });

  it("keeps existing query parameters", () => {
    expect(withPendingAction("/pets?species=dog", "shortlist")).toBe(
      "/pets?species=dog&action=shortlist",
    );
  });

  it("returns the plain path without an action", () => {
    expect(withPendingAction("/pets/abc")).toBe("/pets/abc");
  });

  it("builds an encoded sign-in URL", () => {
    expect(signInUrlFor("/pets/abc", "shortlist")).toBe(
      "/sign-in?next=%2Fpets%2Fabc%3Faction%3Dshortlist",
    );
  });

  it("round-trips path and action", () => {
    const next = withPendingAction("/pets/abc?x=1", "shortlist");
    expect(parsePendingAction(next)).toEqual({
      path: "/pets/abc?x=1",
      action: "shortlist",
    });
  });

  it("reports no action when absent", () => {
    expect(parsePendingAction("/pets/abc")).toEqual({
      path: "/pets/abc",
      action: null,
    });
  });

  it("falls back to / for an off-site next", () => {
    expect(withPendingAction("https://evil.example", "shortlist")).toBe(
      "/?action=shortlist",
    );
    expect(parsePendingAction("//evil.example")).toEqual({
      path: "/",
      action: null,
    });
  });
});
