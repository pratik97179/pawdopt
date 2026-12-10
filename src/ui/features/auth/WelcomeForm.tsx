"use client";

import { useActionState, useState } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import { RadioTiles } from "@/ui/design-system/primitives/RadioTiles";
import { TextField } from "@/ui/design-system/primitives/TextField";
import styles from "./WelcomeForm.module.css";
import { INITIAL_WELCOME_STATE, type WelcomeState } from "./welcomeState";

const ROLE_TILES = [
  {
    value: "adopter",
    label: "I want to adopt",
    sublabel: "Find a dog or cat that fits your home.",
  },
  {
    value: "shelter_staff",
    label: "I work at a shelter",
    sublabel: "List pets and manage adoption requests.",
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
  const [role, setRole] = useState("");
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
        <input type="hidden" name="role" value={role} />
        <RadioTiles
          label="I am here to"
          size="lg"
          tiles={ROLE_TILES}
          onChange={setRole}
          error={errors.role}
        />
        <TextField
          label="Your name"
          name="name"
          autoComplete="name"
          defaultValue={defaultName}
          error={errors.name}
        />
        <Action type="submit" size="large" pending={pending} fit="fill">
          Continue
        </Action>
      </form>
    </section>
  );
}
