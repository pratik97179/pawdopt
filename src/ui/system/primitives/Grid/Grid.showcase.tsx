import { Showcase } from "../../showcase/Showcase";
import { Surface } from "../Surface/Surface";
import { Grid } from "./Grid";

/** Gallery entry for Grid. */
export function GridShowcase() {
  return (
    <Showcase
      name="Grid"
      purpose="Auto-fit columns at a minimum width; collapses to one column without overflow."
      tokens={["space-*"]}
    >
      <Showcase.Example label="min 8rem, gap group (resize the window)">
        <Grid as="ul" min="8rem" gap="group">
          {Array.from({ length: 6 }, (_, i) => (
            <Surface as="li" key={i} tone="well" round="control" padding="group">
              Cell {i + 1}
            </Surface>
          ))}
        </Grid>
      </Showcase.Example>
    </Showcase>
  );
}
