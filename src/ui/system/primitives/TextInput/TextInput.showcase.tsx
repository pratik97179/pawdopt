import { Showcase } from "../../showcase/Showcase";
import { TextInput } from "./TextInput";

/** Gallery entry for TextInput. */
export function TextInputShowcase() {
  return (
    <Showcase
      name="TextInput"
      purpose="Single-line native text control with the system look; Field adds the label, hint and error."
      tokens={["size-control", "round-control", "color-line-firm, critical, well", "border-hairline"]}
      keyboard={[["Tab", "focus"]]}
      aria="Needs a name: a Field label or aria-label. aria-invalid turns the outline critical."
    >
      <Showcase.Example label="empty, filled, invalid, disabled">
        <TextInput aria-label="Your name" placeholder="Asha Rao" />
        <TextInput aria-label="Your name, filled" defaultValue="Asha Rao" />
        <TextInput aria-label="Email, invalid" type="email" defaultValue="asha@" aria-invalid />
        <TextInput aria-label="Your name, disabled" defaultValue="Asha Rao" disabled />
      </Showcase.Example>
    </Showcase>
  );
}
