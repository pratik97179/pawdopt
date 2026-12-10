"use client";

import { useActionState } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Field } from "@/ui/system/compositions/Field/Field";
import { TileSet } from "@/ui/system/compositions/TileSet/TileSet";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import styles from "./WelcomeForm.module.css";
import { INITIAL_WELCOME_STATE, type WelcomeState } from "./welcomeState";

const ROLES = [
  {
    value: "adopter",
    label: "I want to adopt",
    hint: "Find a dog or cat that fits your home.",
  },
  {
    value: "shelter_staff",
    label: "I work at a shelter",
    hint: "List pets and manage adoption requests.",
  },
] as const;

type Props = Readonly<{
  defaultName: string;
  next: string;
  action: (previous: WelcomeState, formData: FormData) => Promise<WelcomeState>;
}>;

/**
 * Role choice and name form shown to new users.
 * @param defaultName Name from the sign-in provider, if any.
 * @param next Path adopters open afterwards.
 * @param action Server action that saves the choice.
 */
export function WelcomeForm({ defaultName, next, action }: Props) {
  const [state, submit, pending] = useActionState(
    action,
    INITIAL_WELCOME_STATE,
  );
  const errors = state.status === "invalid" ? state.fieldErrors : {};

  return (
    <section className={styles.card} aria-labelledby="welcome-title">
      <h1 id="welcome-title" className="type-title-1">
        Welcome to Pawdopt
      </h1>
      <p className={styles.lead}>
        Tell us how you will use it. You can&apos;t change this later.
      </p>
      <form action={submit} className={styles.form} noValidate>
        <input type="hidden" name="next" value={next} />
        <TileSet
          label="I am here to"
          name="role"
          choices={ROLES}
          error={errors.role}
        />
        <Field label="Your name" error={errors.name}>
          <TextInput
            name="name"
            autoComplete="name"
            defaultValue={defaultName}
          />
        </Field>
        <Action type="submit" size="large" pending={pending} fit="fill">
          Continue
        </Action>
      </form>
    </section>
  );
}
