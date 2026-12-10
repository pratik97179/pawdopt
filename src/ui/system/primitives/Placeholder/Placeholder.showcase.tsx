import { Showcase } from "../../showcase/Showcase";
import { Stack } from "../Stack/Stack";
import { Placeholder } from "./Placeholder";

/** Gallery entry for Placeholder. */
export function PlaceholderShowcase() {
  return (
    <Showcase
      name="Placeholder"
      purpose="A shimmering stand-in shaped like content that is still loading."
      tokens={["color-well-deep, card", "round-*", "motion-loop-shimmer"]}
      aria="Hidden from assistive tech. The loading region sets aria-busy or role=status instead. Calm mode holds still."
    >
      <Showcase.Example label="lines, circle, block">
        <Stack gap="near">
          <Placeholder width="10rem" height="0.875rem" />
          <Placeholder width="14rem" />
        </Stack>
        <Placeholder width="3rem" height="3rem" round="circle" />
        <Placeholder width="12rem" height="6rem" round="card" />
      </Showcase.Example>
    </Showcase>
  );
}
