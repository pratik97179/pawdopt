import { Showcase } from "../../showcase/Showcase";
import { Checkbox } from "./Checkbox";

/** Gallery entry for Checkbox. */
export function CheckboxShowcase() {
  return (
    <Showcase
      name="Checkbox"
      purpose="A native checkbox with a drawn box, visible label and an optional hint or error."
      tokens={["size-target-min", "color-ink, line-firm, critical", "motion-spring-snappy", "motion-spring-elastic"]}
      keyboard={[["Space", "toggle"]]}
      aria="Native checkbox. The hint or error is tied with aria-describedby; an error sets aria-invalid."
    >
      <Showcase.Example label="states">
        <Checkbox label="I have a garden" hint="Helps match dogs" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Accept the terms" error="Accept the terms to apply." />
        <Checkbox label="Disabled" disabled />
      </Showcase.Example>
    </Showcase>
  );
}
