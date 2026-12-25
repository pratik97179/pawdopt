import { Showcase } from "../../showcase/Showcase";
import { TextArea } from "../../primitives/TextArea/TextArea";
import { TextInput } from "../../primitives/TextInput/TextInput";
import { Field } from "./Field";

/** Gallery entry for Field. */
export function FieldShowcase() {
  return (
    <Showcase
      name="Field"
      purpose="A visible label and a hint or error around one native control; wires id, aria-describedby and aria-invalid."
      tokens={[
        "text-note, text-caption",
        "color-ink-soft, critical",
        "space-near",
      ]}
      keyboard={[["Tab", "focus the control; the label click focuses it too"]]}
      aria="label for=id; the note is aria-describedby; error sets aria-invalid on the control."
    >
      <Showcase.Example label="hint">
        <Field label="Your name" hint="As on your ID">
          <TextInput name="name" autoComplete="name" />
        </Field>
      </Showcase.Example>
      <Showcase.Example label="error">
        <Field label="Email" error="Enter an email like name@example.com">
          <TextInput type="email" defaultValue="name@" />
        </Field>
      </Showcase.Example>
      <Showcase.Example label="text area">
        <Field label="About your home" hint="Garden, other pets, who is home">
          <TextArea maxLength={500} />
        </Field>
      </Showcase.Example>
      <Showcase.Example label="disabled">
        <Field label="Shelter">
          <TextInput defaultValue="Happy Tails" disabled />
        </Field>
      </Showcase.Example>
    </Showcase>
  );
}
