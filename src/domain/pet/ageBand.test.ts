import { describe, expect, it } from "vitest";
import { ageBandOf, isInAgeBand } from "./ageBand";

describe("ageBandOf", () => {
  it.each([
    [0, "baby"],
    [11, "baby"],
    [12, "young"],
    [35, "young"],
    [36, "adult"],
    [95, "adult"],
    [96, "senior"],
    [180, "senior"],
  ] as const)("puts %i months in %s", (months, band) => {
    expect(ageBandOf(months)).toBe(band);
  });
});

describe("isInAgeBand", () => {
  it("is false for an unknown age", () => {
    expect(isInAgeBand(null, "adult")).toBe(false);
  });

  it("is true only for the matching band", () => {
    expect(isInAgeBand(40, "adult")).toBe(true);
    expect(isInAgeBand(40, "young")).toBe(false);
  });
});
