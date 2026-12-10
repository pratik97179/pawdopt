import { Showcase } from "../../showcase/Showcase";
import { Spinner } from "./Spinner";

/** Gallery entry for Spinner. */
export function SpinnerShowcase() {
  return (
    <Showcase
      name="Spinner"
      purpose="Indeterminate progress in the current text colour."
      tokens={["size-icon, size-icon-large", "border-ring", "motion-loop-spin", "motion-loop-shimmer (calm)"]}
      aria='With `label`: role="status" named by it. Without: decoration inside a control that sets aria-busy. Calm mode breathes instead of spinning.'
    >
      <Showcase.Example label="regular with label, small">
        <Spinner label="Loading pets" />
        <Spinner size="small" />
      </Showcase.Example>
    </Showcase>
  );
}
