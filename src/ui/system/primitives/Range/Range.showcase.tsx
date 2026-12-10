"use client";

import { Showcase } from "../../showcase/Showcase";
import { Range } from "./Range";

const km = (value: number) => `${value} km`;

/** Gallery entry for Range. */
export function RangeShowcase() {
  return (
    <Showcase
      name="Range"
      purpose="A stretchy slider over a native range input: follows the pointer 1:1 and springs to the nearest step."
      tokens={["color-accent, line, line-firm, card", "motion-spring-liquid", "motion-spring-snappy", "round-pill"]}
      keyboard={[
        ["← ↓ / → ↑", "one step"],
        ["Page Up / Page Down", "a larger step"],
        ["Home / End", "min / max"],
      ]}
      aria="Native input type=range: role slider, aria-valuenow from the value, aria-valuetext from `format`. Every key press commits."
    >
      <Showcase.Example label="uncontrolled, marks and labels">
        <Range
          label="Distance"
          min={0}
          max={30}
          defaultValue={12}
          format={km}
          marks={[5, 10, 15, 20, 25]}
          labels={[0, 15, 30]}
        />
      </Showcase.Example>
      <Showcase.Example label="disabled">
        <Range label="Distance, disabled" min={0} max={30} defaultValue={20} format={km} disabled />
      </Showcase.Example>
    </Showcase>
  );
}
