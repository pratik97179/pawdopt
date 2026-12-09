import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "./Icon";
import { iconNames } from "./names";
import { iconPaths } from "./paths";

describe("icon set", () => {
  it("has the PRD icon count with unique names", () => {
    expect(new Set(iconNames).size).toBe(iconNames.length);
    expect(iconNames).toHaveLength(45);
  });

  it.each(iconNames)("%s has path data", (name) => {
    expect(iconPaths[name].length).toBeGreaterThan(0);
  });
});

describe("Icon", () => {
  it("hides from assistive tech without a title", () => {
    const { container } = render(<Icon name="search" />);
    const svg = container.querySelector("svg");

    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("role")).toBeNull();
    expect(svg?.querySelector("title")).toBeNull();
  });

  it("exposes an image role with a title", () => {
    const { getByRole } = render(<Icon name="bell" title="Notifications" />);

    expect(getByRole("img", { name: "Notifications" })).toBeTruthy();
  });

  it("draws on the 24px grid with the shared stroke", () => {
    const svg = render(<Icon name="paw" />).container.querySelector("svg");

    expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg?.getAttribute("width")).toBe("24");
    expect(svg?.getAttribute("stroke-width")).toBe("1.6");
    expect(svg?.getAttribute("stroke-linecap")).toBe("round");
    expect(svg?.getAttribute("stroke-linejoin")).toBe("round");
    expect(svg?.getAttribute("fill")).toBe("none");
  });

  it("fills the heart when asked and honours size", () => {
    const svg = render(
      <Icon name="heart" filled size={16} />,
    ).container.querySelector("svg");

    expect(svg?.getAttribute("fill")).toBe("currentColor");
    expect(svg?.getAttribute("width")).toBe("16");
  });
});
