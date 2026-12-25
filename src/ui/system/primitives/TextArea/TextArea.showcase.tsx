import { Showcase } from "../../showcase/Showcase";
import { TextArea } from "./TextArea";

/** Gallery entry for TextArea. */
export function TextAreaShowcase() {
  return (
    <Showcase
      name="TextArea"
      purpose="Multi-line native text control with TextInput's look; resizes vertically."
      tokens={["TextInput's tokens"]}
      keyboard={[["Tab", "focus"]]}
      aria="Needs a name: a Field label or aria-label."
    >
      <Showcase.Example label="empty">
        <TextArea aria-label="About your home" placeholder="Garden, other pets, who is home" />
      </Showcase.Example>
    </Showcase>
  );
}
