"use client";

import { Showcase } from "../../showcase/Showcase";
import { TileSet } from "./TileSet";

const roles = [
  {
    value: "adopter",
    label: "I want to adopt",
    hint: "Find a dog or cat that fits your home.",
  },
  {
    value: "staff",
    label: "I work at a shelter",
    hint: "List pets and manage adoption requests.",
  },
] as const;

/** Gallery entry for TileSet. */
export function TileSetShowcase() {
  return (
    <Showcase
      name="TileSet"
      purpose="Exclusive options that each need a hint line, under a visible label; submits with its form through `name`."
      tokens={[
        "color-line-firm, card, ink, ink-inverse, well",
        "round-control",
        "size-control-large",
      ]}
      keyboard={[
        [
          "Tab",
          "enter on the chosen tile, else the first (without choosing it)",
        ],
        ["← → ↑ ↓", "move and select"],
      ]}
      aria="radiogroup labelled by the visible label; error is aria-describedby and sets aria-invalid."
    >
      <Showcase.Example label="nothing chosen">
        <TileSet label="I am here to" choices={roles} name="role" />
      </Showcase.Example>
      <Showcase.Example label="error">
        <TileSet
          label="I am here to"
          choices={roles}
          error="Choose how you will use Pawdopt"
        />
      </Showcase.Example>
    </Showcase>
  );
}
