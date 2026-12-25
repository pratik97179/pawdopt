"use client";

import { Showcase } from "../../showcase/Showcase";
import { Segments } from "./Segments";

const species = [
  { value: "any", label: "All", tint: "butter" },
  { value: "dog", label: "Dogs", sticker: "dog", tint: "sky" },
  { value: "cat", label: "Cats", sticker: "cat", tint: "peach" },
] as const;

/** Gallery entry for Segments. */
export function SegmentsShowcase() {
  return (
    <Showcase
      name="Segments"
      purpose="Two to four exclusive modes, always visible; the chosen sticker turns orange."
      tokens={[
        "mat-butter, sky, peach",
        "sticker-coral, edge",
        "shadow-sticker",
        "size-control-compact",
      ]}
      keyboard={[
        ["Tab", "enter on the chosen mode"],
        ["← → ↑ ↓", "move and select"],
        ["Home / End", "first / last"],
      ]}
      aria="radiogroup of radio buttons, one Tab stop (roving tabindex)."
    >
      <Showcase.Example label="chosen">
        <Segments label="Species" choices={species} defaultValue="dog" />
      </Showcase.Example>
      <Showcase.Example label="disabled">
        <Segments label="Species" choices={species} disabled />
      </Showcase.Example>
    </Showcase>
  );
}
