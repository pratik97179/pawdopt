import type { Emphasis } from "../Action/Action";
import { Showcase } from "../../showcase/Showcase";
import { IconAction } from "./IconAction";

const emphases: readonly Emphasis[] = ["quiet", "secondary", "raised", "primary"];

/** Gallery entry for IconAction. */
export function IconActionShowcase() {
  return (
    <Showcase
      name="IconAction"
      purpose="A round icon-only button. Its label is required by type and becomes the accessible name."
      tokens={["size-target-min, size-control", "Action's tokens"]}
      keyboard={[
        ["Tab", "focus"],
        ["Enter / Space", "activate"],
      ]}
      aria="`label` becomes aria-label. The 44px regular size is the minimum touch target."
    >
      <Showcase.Example label="emphasis">
        {emphases.map((emphasis) => (
          <IconAction key={emphasis} icon="share" label={`Share, ${emphasis}`} emphasis={emphasis} />
        ))}
      </Showcase.Example>
      <Showcase.Example label="size large, critical, disabled">
        <IconAction icon="x" label="Not for me" emphasis="raised" size="large" />
        <IconAction icon="trash" label="Delete" intent="critical" />
        <IconAction icon="heart" label="Save" emphasis="raised" size="large" disabled />
      </Showcase.Example>
    </Showcase>
  );
}
