"use client";

import { Showcase } from "../../showcase/Showcase";
import { Segments } from "./Segments";

const species = [
  { value: "any", label: "All", icon: "paw" },
  { value: "dog", label: "Dogs", icon: "dog" },
  { value: "cat", label: "Cats", icon: "cat" },
] as const;

/** Gallery entry for Segments. */
export function SegmentsShowcase() {
  return (
    <Showcase
      name="Segments"
      purpose="Two to four exclusive modes, always visible; the tray springs to the chosen one."
      tokens={[
        "color-well-deep, card, ink, ink-soft",
        "shadow-rest",
        "motion-spring-liquid",
        "size-control, size-control-sm",
      ]}
      keyboard={[
        ["Tab", "enter on the chosen mode"],
        ["← → ↑ ↓", "move and select"],
        ["Home / End", "first / last"],
      ]}
      aria="radiogroup of radio buttons, one Tab stop (roving tabindex)."
    >
      <Showcase.Example label="regular">
        <Segments label="Species" choices={species} defaultValue="dog" />
      </Showcase.Example>
      <Showcase.Example label="compact">
        <Segments label="Species" size="compact" choices={species} />
      </Showcase.Example>
      <Showcase.Example label="disabled">
        <Segments label="Species" choices={species} disabled />
      </Showcase.Example>
    </Showcase>
  );
}
