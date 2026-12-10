import { describe, expect, it } from "vitest";
import { buildCss } from "../../../../scripts/build-tokens.mjs";
import { resolveTokens } from "./flatten.mjs";
import source from "./tokens.json";

const values = resolveTokens(source);
const css = buildCss(source);

describe("tokens.json", () => {
  it.each([
    ["color-bg-page", "#FBF8F4"],
    ["color-bg-raised", "#FFFFFF"],
    ["color-bg-subtle", "#F3EEE7"],
    ["color-bg-subtle-strong", "#ECE5DC"],
    ["color-text-primary", "#231F1C"],
    ["color-text-secondary", "#4A433E"],
    ["color-text-muted", "#7A716A"],
    ["color-text-faint", "#A0968E"],
    ["color-border-hairline", "rgba(35,31,28,.09)"],
    ["color-border-strong", "rgba(35,31,28,.16)"],
    ["color-accent", "#EC6A3C"],
    ["color-accent-soft", "#FCE6DC"],
    ["color-accent-ink", "#A8411C"],
    ["color-positive", "#2F6B4F"],
    ["color-positive-soft", "#E3EFE7"],
    ["color-danger", "#B3261E"],
    ["color-danger-soft", "#FBE7E5"],
    ["space-1", "0.25rem"],
    ["space-16", "4rem"],
    ["space-section", "clamp(3rem, 6vw, 5rem)"],
    ["space-edge", "clamp(2rem, 5vw, 4rem)"],
    ["radius-xl", "2rem"],
    ["radius-lg", "1.375rem"],
    ["radius-md", "0.875rem"],
    ["radius-sm", "0.625rem"],
    ["motion-fast", "150ms"],
    ["motion-base", "250ms"],
    ["motion-slow", "450ms"],
    ["ease-out", "cubic-bezier(.2,.8,.2,1)"],
    ["ease-spring", "cubic-bezier(.34,1.4,.5,1)"],
    ["size-wrap", "120rem"],
    ["size-nav", "4.25rem"],
    ["bp-compact", "47.5rem"],
    ["bp-medium", "64rem"],
    ["bp-wide", "80rem"],
  ])("%s is %s", (name, value) => {
    expect(values.get(name)).toBe(value);
  });

  it.each([
    ["display", "clamp(2.75rem, 6.2vw, 5.5rem)", "1.02", "600", "-0.035em"],
    ["sentence", "clamp(1.5rem, 1rem + 1.6vw, 2.5rem)", "1.32", "300", "-0.02em"],
    ["title-1", "clamp(2.25rem, 4.4vw, 3.5rem)", "1.05", "600", "-0.03em"],
    ["title-2", "clamp(1.625rem, 2.6vw, 2.125rem)", "1.12", "600", "-0.025em"],
    ["title-3", "1.375rem", "1.25", "600", "-0.02em"],
    ["headline", "1.0625rem", "1.3", "600", "-0.015em"],
    ["body", "1.0625rem", "1.47", "400", "-0.011em"],
    ["callout", "0.9375rem", "1.4", "400", "0em"],
    ["footnote", "0.8125rem", "1.38", "500", "0em"],
    ["numeral", "2.75rem", "1", "600", "-0.04em"],
  ])("type-%s matches the type scale", (style, ...expected) => {
    const actual = ["size", "line", "weight", "tracking"].map((part) =>
      values.get(`type-${style}-${part}`),
    );
    expect(actual).toEqual(expected);
  });
});

describe("buildCss", () => {
  it("is deterministic", () => {
    expect(buildCss(source)).toBe(css);
  });

  it("points semantic variables at reference variables", () => {
    expect(css).toContain("--color-bg-page: var(--ref-color-cream-50);");
    expect(css).toContain("--button-primary-bg: var(--color-text-primary);");
  });

  it("shrinks body type and the nav below the compact breakpoint", () => {
    expect(css).toMatch(
      /@media \(width < 47\.5rem\) \{\s+:root \{\s+--type-body-size: 1rem;\s+--size-nav: 3\.5rem;/,
    );
  });

  it("emits a class per text style", () => {
    expect(css).toContain(".type-numeral {");
    expect(css).toContain("font-variant-numeric: var(--type-numeral-numeric);");
  });

  it("fails on an alias that points nowhere", () => {
    const broken = {
      ...source,
      component: { deck: { radius: "{radius.no}" } },
    };
    expect(() => buildCss(broken)).toThrow("Unknown token: radius-no");
  });
});
