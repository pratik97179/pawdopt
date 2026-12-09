import { describe, expect, it } from "vitest";
import { safeNextPath } from "./NextPath";

describe("safeNextPath", () => {
  it("keeps local paths with query strings", () => {
    expect(safeNextPath("/pets/1?tab=about")).toBe("/pets/1?tab=about");
  });

  it.each([
    undefined,
    null,
    "",
    "pets",
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "/a\nb",
  ])("falls back to / for %j", (raw) => {
    expect(safeNextPath(raw)).toBe("/");
  });
});
