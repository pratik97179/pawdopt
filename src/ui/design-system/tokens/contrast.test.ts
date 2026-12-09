import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { resolveTokens } from "./flatten.mjs";
import source from "./tokens.json";

const values = resolveTokens(source);
const page = values.get("color-bg-page")!;

// color-accent is a mark and fill colour; accent text uses color-accent-ink.
const textTokens = [
  ...[...values.keys()].filter((name) => name.startsWith("color-text-")),
  "color-accent-ink",
  "color-positive",
  "color-danger",
].filter((name) => name !== "color-text-faint");

describe("contrastRatio", () => {
  it("gives 21 for black on white and 1 for a colour on itself", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21);
    expect(contrastRatio("#FBF8F4", "#FBF8F4")).toBeCloseTo(1);
  });

  it("blends alpha over the background", () => {
    expect(contrastRatio("rgba(0,0,0,0)", "#FFFFFF")).toBeCloseTo(1);
  });

  it("rejects values that are not colours", () => {
    expect(() => contrastRatio("12px", "#FFFFFF")).toThrow("Not a colour");
  });
});

describe("text colour tokens", () => {
  it.each(textTokens)("%s reaches 4.5:1 on color-bg-page", (name) => {
    expect(contrastRatio(values.get(name)!, page)).toBeGreaterThanOrEqual(4.5);
  });
});
