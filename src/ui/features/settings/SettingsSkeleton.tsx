import { SignOutLabel } from "@/ui/features/auth/SignOutLabel";
import rows from "@/ui/features/auth/AccountRow.module.css";
import { BlankSentence } from "@/ui/features/discover/BlankHome";
import { Field } from "@/ui/system/compositions/Field/Field";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Switch } from "@/ui/system/primitives/Switch/Switch";
import { Text } from "@/ui/system/primitives/Text/Text";
import { BlankControl } from "@/ui/system/primitives/TextInput/BlankControl";
import styles from "./SettingsCard.module.css";

/** The settings card with its questions in place, while the user's answers load. */
export function SettingsSkeleton() {
  return (
    <div className={styles.card} role="status" aria-label="Loading settings">
      <div className={styles.head}>
        <Placeholder width="4rem" height="4rem" round="circle" />
        <div className={styles.blank}>
          <Placeholder width="9rem" height="1.5rem" />
          <Placeholder width="12rem" height="0.875rem" />
        </div>
      </div>
      <div className={styles.panel} inert>
        <Field label="Your name">
          <BlankControl />
        </Field>
        <Field label="About you" hint="Shown with the pets you list.">
          <BlankControl width="80%" tall />
        </Field>
        <Field
          label="Your area"
          hint="Your pets appear here on the map. Others never see your address."
        >
          <BlankControl />
        </Field>
        <Switch
          label="I foster pets"
          hint="Shows a Foster tag next to your name."
        />
        <Action fit="fill" disabled>
          Save changes
        </Action>
      </div>
      <div className={styles.panel}>
        <p className={styles.panelTitle}>Your home</p>
        <BlankSentence />
        <Text as="p" role="caption" tone="ink-soft">
          Discover uses this to find pets that fit. Changes save as you make them.
        </Text>
      </div>
      <div className={styles.rows}>
        <div className={rows.row}>
          <SignOutLabel busy={false} />
        </div>
      </div>
    </div>
  );
}
