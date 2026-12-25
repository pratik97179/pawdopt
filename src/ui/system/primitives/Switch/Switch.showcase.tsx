import { Showcase } from "../../showcase/Showcase";
import { Switch } from "./Switch";

/** Gallery entry for Switch. */
export function SwitchShowcase() {
  return (
    <Showcase
      name="Switch"
      purpose="An on/off setting that takes effect at once."
      tokens={["size-target-min", "color-ink, line-firm, card", "motion-spring-liquid"]}
      keyboard={[["Space", "toggle"]]}
      aria='Native checkbox with role="switch"; the browser reports the on/off state.'
    >
      <Showcase.Example label="states">
        <Switch label="Email updates" hint="One email a day at most" />
        <Switch label="On" defaultChecked />
        <Switch label="Disabled" disabled />
      </Showcase.Example>
    </Showcase>
  );
}
