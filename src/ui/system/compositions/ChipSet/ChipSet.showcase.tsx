"use client";

import { Showcase } from "../../showcase/Showcase";
import { ChipSet } from "./ChipSet";

const ages = [
  { value: "any", label: "Any age", icon: "grid" },
  { value: "baby", label: "Under 1", icon: "sprout" },
  { value: "young", label: "1–3 yrs", icon: "leaf" },
  { value: "senior", label: "8+ yrs", icon: "senior", disabled: true },
] as const;

const traits = [
  { value: "kids", label: "Kids", icon: "kids" },
  { value: "cats", label: "Cats", icon: "cat" },
  { value: "dogs", label: "Dogs", icon: "dog" },
] as const;

/** Gallery entry for ChipSet. */
export function ChipSetShowcase() {
  return (
    <Showcase
      name="ChipSet"
      purpose="Scannable tags that wrap; one at a time, or several with `multiple`."
      tokens={[
        "color-line, ink, ink-soft, ink-inverse",
        "size-control-compact",
        "round-pill",
        "motion-scale-press",
      ]}
      keyboard={[
        ["Tab", "enter on the chosen tag, else the first"],
        ["← → ↑ ↓", "single: move and select; multiple: move"],
        ["Space / Enter", "multiple: toggle"],
      ]}
      aria="Single: radiogroup of radios. Multiple: group of aria-pressed buttons. One Tab stop."
    >
      <Showcase.Example label="single, a disabled tag">
        <ChipSet label="Age" choices={ages} defaultValue="any" />
      </Showcase.Example>
      <Showcase.Example label="multiple">
        <ChipSet
          multiple
          label="Good with"
          choices={traits}
          defaultValue={["kids"]}
        />
      </Showcase.Example>
    </Showcase>
  );
}
