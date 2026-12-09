import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Avatar, initialsOf } from "./Avatar";
import { AvatarStack } from "./AvatarStack";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Pill } from "./Pill";
import { RoundAction } from "./RoundAction";

describe("Button", () => {
  it("renders a button of type button by default", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it("renders an anchor when href is given", () => {
    render(<Button href="/pets">Browse</Button>);

    expect(screen.getByRole("link", { name: "Browse" })).toHaveAttribute(
      "href",
      "/pets",
    );
  });

  it("sets aria-busy and ignores clicks while loading", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Send
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Send" });
    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disables the native button", () => {
    render(<Button disabled>Send</Button>);

    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("drops the href of a disabled link", () => {
    render(
      <Button href="/pets" disabled>
        Browse
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Browse" });

    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
  });

  it("exposes variant and size", () => {
    render(
      <Button variant="danger" size="lg">
        Delete
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Delete" });

    expect(button).toHaveAttribute("data-variant", "danger");
    expect(button).toHaveAttribute("data-size", "lg");
  });
});

describe("IconButton and RoundAction", () => {
  it("use the aria-label as the accessible name", () => {
    render(
      <>
        <IconButton aria-label="Search">x</IconButton>
        <RoundAction aria-label="Skip">x</RoundAction>
      </>,
    );

    expect(screen.getByRole("button", { name: "Search" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Skip" })).toBeVisible();
  });

  it("reports toggle state with aria-pressed", () => {
    render(
      <IconButton aria-label="Shortlist" pressed>
        x
      </IconButton>,
    );

    expect(screen.getByRole("button", { name: "Shortlist" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("requires an aria-label at compile time", () => {
    // @ts-expect-error aria-label is required
    const element = <IconButton>x</IconButton>;

    expect(element).toBeTruthy();
  });
});

describe("Pill", () => {
  it("shows a leading icon when asked", () => {
    const { container } = render(<Pill icon="check">Vaccinated</Pill>);

    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("Vaccinated")).toBeVisible();
  });
});

describe("Avatar", () => {
  it.each([
    ["Asha Rao", "AR"],
    ["  madonna ", "M"],
    ["Ana Maria de Souza", "AM"],
  ])("takes initials from %s", (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });

  it("falls back to initials with the name as label", () => {
    render(<Avatar name="Asha Rao" />);

    expect(screen.getByRole("img", { name: "Asha Rao" })).toHaveTextContent(
      "AR",
    );
  });

  it("renders an image with alt text when src is given", () => {
    render(<Avatar name="Asha Rao" src="/seed/x.webp" />);

    expect(screen.getByAltText("Asha Rao")).toBeInTheDocument();
  });
});

describe("AvatarStack", () => {
  const people = ["A One", "B Two", "C Three", "D Four", "E Five"].map(
    (name) => ({ name }),
  );

  it("shows +N beyond max", () => {
    render(<AvatarStack people={people} max={3} />);

    expect(screen.getByText("+2")).toBeVisible();
    expect(screen.getAllByRole("img")).toHaveLength(3);
  });

  it("omits the counter when everyone fits", () => {
    render(<AvatarStack people={people.slice(0, 2)} max={3} />);

    expect(screen.queryByText(/^\+/)).toBeNull();
  });
});
