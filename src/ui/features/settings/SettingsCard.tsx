"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { Field } from "@/ui/system/compositions/Field/Field";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Badge } from "@/ui/system/primitives/Badge/Badge";
import { Switch } from "@/ui/system/primitives/Switch/Switch";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import { INITIAL_SETTINGS_STATE, type SettingsState } from "./settingsState";
import styles from "./SettingsCard.module.css";

export const SAVED_COPY = "Saved. This is how others see you now.";

type Props = Readonly<{
  name: string;
  email: string;
  isFoster: boolean;
  save: (previous: SettingsState, formData: FormData) => Promise<SettingsState>;
  children: ReactNode;
}>;

/**
 * The signed-in user's card: how others see them on top, redrawn as they
 * type, the details they can change, and the account's own actions.
 * @param name the saved name
 * @param email the address they sign in with
 * @param isFoster whether they carry the Foster tag
 * @param save server action that saves the details
 * @param children rows for account actions, such as signing out
 */
export function SettingsCard({ name, email, isFoster, save, children }: Props) {
  const [state, submit, pending] = useActionState(save, INITIAL_SETTINGS_STATE);
  const [draft, setDraft] = useState({ name, isFoster });
  const [refused, setRefused] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "saved") toast(SAVED_COPY);
  }, [state]);

  const shownName = draft.name.trim() || name;
  const changed =
    draft.name.trim() !== name || draft.isFoster !== isFoster;
  const error =
    state.status === "invalid" && draft.name === refused
      ? (state.fieldErrors.name ?? state.message)
      : undefined;

  return (
    <div className={styles.card}>
      <header className={styles.head}>
        <Avatar name={shownName} size="large" aria-hidden />
        <div className={styles.who}>
          <p className={styles.name}>{shownName}</p>
          <p className={styles.email}>{email}</p>
        </div>
        {draft.isFoster && (
          <span className={styles.tag}>
            <Badge tone="positive" icon="paw">
              Foster
            </Badge>
          </span>
        )}
      </header>
      <form
        action={(formData) => {
          setRefused(draft.name);
          submit(formData);
        }}
        className={styles.panel}
        noValidate
      >
        <Field label="Your name" error={error}>
          <TextInput
            name="name"
            autoComplete="name"
            value={draft.name}
            onChange={(event) =>
              setDraft({ ...draft, name: event.target.value })
            }
          />
        </Field>
        <Switch
          name="isFoster"
          label="I foster pets"
          hint="Shows a Foster tag next to your name."
          checked={draft.isFoster}
          onCheckedChange={(next) => setDraft({ ...draft, isFoster: next })}
        />
        <Action type="submit" fit="fill" pending={pending} disabled={!changed && !pending}>
          Save changes
        </Action>
      </form>
      <div className={styles.rows}>{children}</div>
    </div>
  );
}
