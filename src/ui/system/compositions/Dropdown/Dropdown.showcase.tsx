import { Showcase } from "../../showcase/Showcase";
import { Field } from "../Field/Field";
import { Dropdown } from "./Dropdown";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
] as const;

const sorts = [
  { value: "nearest", label: "Nearest" },
  { value: "newest", label: "Newest" },
] as const;

/** Gallery entry for Dropdown. */
export function DropdownShowcase() {
  return (
    <Showcase
      name="Dropdown"
      purpose="A long list of exclusive choices on the native select: the platform picker, keyboard and form support."
      tokens={[
        "size-control, size-control-sm",
        "round-control, round-pill",
        "color-line-firm, card",
      ]}
      keyboard={[
        ["Space / Enter / Alt ↓", "open the platform picker"],
        ["↑ ↓", "change the value"],
      ]}
      aria="Native select; named by a Field label or aria-label."
    >
      <Showcase.Example label="in a Field">
        <Field label="Size" hint="Fully grown">
          <Dropdown choices={sizes} defaultValue="medium" />
        </Field>
      </Showcase.Example>
      <Showcase.Example label="error">
        <Field label="Size" error="Pick a size">
          <Dropdown choices={sizes} />
        </Field>
      </Showcase.Example>
      <Showcase.Example label="compact, toolbar">
        <Dropdown
          aria-label="Sort by"
          size="compact"
          choices={sorts}
          defaultValue="nearest"
        />
      </Showcase.Example>
      <Showcase.Example label="disabled">
        <Field label="Size">
          <Dropdown choices={sizes} disabled />
        </Field>
      </Showcase.Example>
    </Showcase>
  );
}
