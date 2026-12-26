"use client";

import { useActionState } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Checkbox } from "@/ui/system/primitives/Checkbox/Checkbox";
import { Field } from "@/ui/system/compositions/Field/Field";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import { BlankControl } from "@/ui/system/primitives/TextInput/BlankControl";
import styles from "./WelcomeForm.module.css";
import { INITIAL_WELCOME_STATE, type WelcomeState } from "./welcomeState";

type Props = Readonly<{
  defaultName: string | null;
  next: string;
  action: (previous: WelcomeState, formData: FormData) => Promise<WelcomeState>;
}>;

/**
 * Name and foster tag form shown to new users.
 * @param defaultName Name from the sign-in provider, empty if it gave none, or null while it loads.
 * @param next Path to open afterwards.
 * @param action Server action that saves the details.
 */
export function WelcomeForm({ defaultName, next, action }: Props) {
  const [state, submit, pending] = useActionState(
    action,
    INITIAL_WELCOME_STATE,
  );
  const errors = state.status === "invalid" ? state.fieldErrors : {};

  return (
    <section className={styles.card} aria-labelledby="welcome-title">
      <h1 id="welcome-title" className="text-title">
        Welcome to Pawdopt
      </h1>
      <p className={styles.lead}>
        Adopt a pet, or find a new home for one of yours.
      </p>
      <form action={submit} className={styles.form} noValidate>
        <input type="hidden" name="next" value={next} />
        <Field label="Your name" error={errors.name}>
          {defaultName === null ? (
            <BlankControl />
          ) : (
            <TextInput name="name" autoComplete="name" defaultValue={defaultName} />
          )}
        </Field>
        <Checkbox
          name="isFoster"
          label="I foster pets"
          hint="Shows a Foster tag next to your name."
        />
        <Action type="submit" size="large" pending={pending} fit="fill">
          Continue
        </Action>
      </form>
    </section>
  );
}
