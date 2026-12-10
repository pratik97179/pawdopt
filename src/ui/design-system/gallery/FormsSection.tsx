import { Checkbox } from "../primitives/Checkbox";
import { InlineSelect } from "../primitives/InlineSelect";
import { RadioTiles } from "../primitives/RadioTiles";
import { SegmentedControl } from "../primitives/SegmentedControl";
import { Select } from "../primitives/Select";
import { Switch } from "../primitives/Switch";
import { TextArea } from "../primitives/TextArea";
import { TextField } from "../primitives/TextField";
import styles from "./gallery.module.css";
import { Section } from "./Section";

const sizes = [
  { value: "any", label: "Any size" },
  { value: "small", label: "Nugget" },
  { value: "large", label: "Big floof" },
];
const species = [
  { value: "dog", label: "a dog" },
  { value: "cat", label: "a cat" },
  { value: "rabbit", label: "a rabbit" },
];
const tiles = [
  { value: "sat", label: "Saturday", sublabel: "10:00 to 12:00" },
  { value: "sun", label: "Sunday", sublabel: "14:00 to 16:00" },
  { value: "mon", label: "Monday", sublabel: "Full", disabled: true },
];
const views = [
  { value: "new", label: "New" },
  { value: "review", label: "In review" },
  { value: "done", label: "Done" },
];

/** Every form primitive in default, focus, filled, error and disabled states. */
export function FormsSection() {
  return (
    <Section title="Forms">
      <div className={styles.matrix}>
        <span className={styles.value}>TextField</span>
        <div className={styles.formGrid}>
          <TextField
            label="Your name"
            hint="As on your ID"
            placeholder="Asha Rao"
          />
          <TextField label="Your name, focus" state="focus" defaultValue="" />
          <TextField label="Your name, filled" defaultValue="Asha Rao" />
          <TextField
            label="Email"
            defaultValue="asha@"
            error="Enter a full email address, like asha@example.com."
          />
          <TextField
            label="Your name, disabled"
            defaultValue="Asha Rao"
            disabled
          />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>TextArea with counter</span>
        <div className={styles.formGrid}>
          <TextArea
            label="About your home"
            maxLength={500}
            hint="Garden, other pets, who is home"
          />
          <TextArea
            label="About your home, filled"
            maxLength={500}
            defaultValue="A flat with a shared garden, two adults working from home."
          />
          <TextArea
            label="Message, error"
            maxLength={500}
            defaultValue=""
            error="Write a few words so the shelter knows who you are."
          />
          <TextArea
            label="Message, disabled"
            maxLength={500}
            defaultValue="Sent"
            disabled
          />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Select</span>
        <div className={styles.formGrid}>
          <Select label="Size" options={sizes} />
          <Select label="Size, focus" options={sizes} state="focus" />
          <Select label="Size, filled" options={sizes} defaultValue="large" />
          <Select
            label="Size, error"
            options={sizes}
            error="Pick a size to continue."
          />
          <Select label="Size, disabled" options={sizes} disabled />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>InlineSelect</span>
        <div className={styles.inlineRow}>
          <p className="type-sentence">
            I am looking for <InlineSelect label="Species" options={species} />
          </p>
          <p className="type-sentence">
            Focus{" "}
            <InlineSelect
              label="Species, focus"
              options={species}
              state="focus"
            />
          </p>
          <p className="type-sentence">
            Filled{" "}
            <InlineSelect
              label="Species, filled"
              options={species}
              defaultValue="rabbit"
            />
          </p>
          <p className="type-sentence">
            Error{" "}
            <InlineSelect label="Species, error" options={species} invalid />
          </p>
          <p className="type-sentence">
            Disabled{" "}
            <InlineSelect
              label="Species, disabled"
              options={species}
              disabled
            />
          </p>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Checkbox and Switch</span>
        <div className={styles.formGrid}>
          <Checkbox label="I have a garden" hint="Helps match dogs" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Focus" state="focus" />
          <Checkbox
            label="Accept the terms"
            error="Accept the terms to apply."
          />
          <Checkbox label="Disabled" disabled />
          <Switch label="Email updates" hint="One email a day at most" />
          <Switch label="On" defaultChecked />
          <Switch label="Focus" state="focus" />
          <Switch label="Disabled" disabled />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>RadioTiles</span>
        <div className={styles.formStack}>
          <RadioTiles
            label="Pick a visit slot"
            tiles={tiles}
            defaultValue="sat"
          />
          <RadioTiles label="Pick a visit slot, none chosen" tiles={tiles} />
          <RadioTiles
            label="Pick a visit slot, error"
            tiles={tiles}
            error="Choose a slot to book."
          />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>SegmentedControl</span>
        <div className={styles.formStack}>
          <SegmentedControl label="Application status" segments={views} />
          <SegmentedControl
            label="Two options"
            segments={views.slice(0, 2)}
            defaultValue="review"
          />
          <SegmentedControl label="Disabled" segments={views} disabled />
        </div>
      </div>
    </Section>
  );
}
