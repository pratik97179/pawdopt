"use client";

import { useState } from "react";
import { Showcase } from "../../showcase/Showcase";
import { Range } from "../../primitives/Range/Range";
import { FacetChoice } from "./FacetChoice";

const sizes = [
  { value: "small", label: "Nugget", hint: "4 pets" },
  { value: "medium", label: "Medium", hint: "7 pets" },
  { value: "large", label: "Big floof", hint: "2 pets" },
] as const;

const traits = [
  { value: "kids", label: "Kids", hint: "6 pets" },
  { value: "cats", label: "Cats", hint: "3 pets" },
] as const;

type Size = (typeof sizes)[number]["value"];
type Trait = (typeof traits)[number]["value"];

/** Gallery entry for FacetChoice. */
export function FacetChoiceShowcase() {
  const [size, setSize] = useState<Size | null>(null);
  const [with_, setWith] = useState<readonly Trait[]>([]);
  const [km, setKm] = useState<number | null>(null);
  return (
    <Showcase
      name="FacetChoice"
      purpose="A filter pill whose options burst out as round photos with a hint line, or as custom content; clearable."
      tokens={[
        "color-line-firm, ink, card, accent",
        "round-pill",
        "motion-spring-liquid (scatter, gather)",
      ]}
      keyboard={[
        ["Enter / Space", "open; on an option: pick (single closes)"],
        ["← → ↑ ↓", "move between options"],
        ["Escape", "close, focus back on the pill"],
        ["Tab", "close and move on"],
      ]}
      aria="Button with aria-expanded; options are a listbox (aria-multiselectable when multiple); custom content is a dialog."
    >
      <Showcase.Example label="single">
        <div>
          <FacetChoice
            label="Size"
            question="How big?"
            clearLabel="Any size"
            choices={sizes}
            value={size}
            onValueChange={setSize}
          />
        </div>
      </Showcase.Example>
      <Showcase.Example label="multiple">
        <div>
          <FacetChoice
            multiple
            label="Good with"
            question="Good with…"
            clearLabel="Clear"
            choices={traits}
            value={with_}
            onValueChange={setWith}
          />
        </div>
      </Showcase.Example>
      <Showcase.Example label="custom content">
        <div>
          <FacetChoice
            label="Distance"
            question="How far?"
            clearLabel="Any distance"
            summary={km === null ? null : `${km} km`}
            onClear={() => setKm(null)}
          >
            <Range
              label="Distance"
              min={0}
              max={30}
              defaultValue={km ?? 10}
              onValueCommit={setKm}
              format={(v) => `${v} km`}
            />
          </FacetChoice>
        </div>
      </Showcase.Example>
    </Showcase>
  );
}
