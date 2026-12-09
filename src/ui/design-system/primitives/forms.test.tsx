import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";
import { InlineSelect } from "./InlineSelect";
import { RadioTiles } from "./RadioTiles";
import { SegmentedControl } from "./SegmentedControl";
import { Select } from "./Select";
import { Switch } from "./Switch";
import { TextArea } from "./TextArea";
import { TextField } from "./TextField";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

describe("TextField", () => {
  it("links label, hint and error to the input", () => {
    render(<TextField label="Email" hint="Work address" error="Invalid" />);

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Work address Invalid");
  });

  it("is not marked invalid without an error", () => {
    render(<TextField label="Email" />);

    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
  });
});

describe("TextArea", () => {
  it("shows a counter that follows typing", () => {
    render(<TextArea label="About" maxLength={500} defaultValue="hello" />);

    expect(screen.getByText("5 / 500")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("About"), {
      target: { value: "hello you" },
    });

    expect(screen.getByText("9 / 500")).toBeInTheDocument();
  });

  it("has no counter without maxLength", () => {
    render(<TextArea label="About" />);

    expect(screen.queryByText(/\//)).not.toBeInTheDocument();
  });
});

describe("Select", () => {
  it("wraps a native select with options", () => {
    render(<Select label="Size" options={options} />);

    expect(screen.getByLabelText("Size").tagName).toBe("SELECT");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });
});

describe("InlineSelect", () => {
  it("is labelled and reports changes", () => {
    const onChange = vi.fn();
    render(
      <InlineSelect label="Species" options={options} onChange={onChange} />,
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Species" }), {
      target: { value: "b" },
    });

    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole("combobox")).toHaveValue("b");
  });
});

describe("Checkbox and Switch", () => {
  it("toggles a checkbox through its label", () => {
    render(<Checkbox label="Garden" />);

    fireEvent.click(screen.getByLabelText("Garden"));

    expect(screen.getByRole("checkbox", { name: "Garden" })).toBeChecked();
  });

  it("exposes the switch role and aria-checked", () => {
    render(<Switch label="Updates" />);

    const toggle = screen.getByRole("switch", { name: "Updates" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

describe("RadioTiles", () => {
  const tiles = [
    { value: "x", label: "X", sublabel: "first" },
    { value: "y", label: "Y", disabled: true },
    { value: "z", label: "Z" },
  ];

  it("moves selection with arrow keys, skipping disabled tiles", () => {
    const onChange = vi.fn();
    render(
      <RadioTiles
        label="Slot"
        tiles={tiles}
        defaultValue="x"
        onChange={onChange}
      />,
    );

    const first = screen.getByRole("radio", { name: /X/ });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });

    expect(onChange).toHaveBeenCalledWith("z");
    expect(screen.getByRole("radio", { name: /Z/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("uses roving tabindex and shows the sublabel", () => {
    render(<RadioTiles label="Slot" tiles={tiles} defaultValue="x" />);

    expect(screen.getByRole("radiogroup", { name: "Slot" })).toBeVisible();
    expect(screen.getByRole("radio", { name: /X/ })).toHaveAttribute(
      "tabindex",
      "0",
    );
    expect(screen.getByRole("radio", { name: /Z/ })).toHaveAttribute(
      "tabindex",
      "-1",
    );
    expect(screen.getByText("first")).toBeInTheDocument();
  });

  it("describes the group with its error", () => {
    render(<RadioTiles label="Slot" tiles={tiles} error="Pick one" />);

    expect(screen.getByRole("radiogroup")).toHaveAccessibleDescription(
      "Pick one",
    );
  });
});

describe("SegmentedControl", () => {
  const segments = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
    { value: "c", label: "C" },
  ];

  it("wraps around with arrow keys and updates the indicator", () => {
    render(<SegmentedControl label="View" segments={segments} />);

    const first = screen.getByRole("radio", { name: "A" });
    fireEvent.keyDown(first, { key: "ArrowLeft" });

    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radiogroup", { name: "View" })).toHaveStyle({
      "--index": "2",
    });
  });

  it("ignores input while disabled", () => {
    render(<SegmentedControl label="View" segments={segments} disabled />);

    fireEvent.keyDown(screen.getByRole("radio", { name: "A" }), {
      key: "ArrowRight",
    });

    expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});
