"use client";

import { signIn } from "next-auth/react";
import { useActionState, useEffect, useState } from "react";
import { GoogleMark } from "@/ui/system/primitives/Icon/GoogleMark";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Field } from "@/ui/system/compositions/Field/Field";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import { useToast } from "@/ui/design-system/patterns/toast/ToastProvider";
import styles from "./SignInForm.module.css";
import { INITIAL_SIGN_IN_STATE, type SignInState } from "./signInState";

export const SEND_FAILED_COPY =
  "We couldn't send the link. Try again in a minute.";

type Props = Readonly<{
  next: string;
  linkExpired: boolean;
  action: (previous: SignInState, formData: FormData) => Promise<SignInState>;
}>;

/**
 * Sign-in card with the Google button and the email-link form.
 * @param next Path to open after signing in.
 * @param linkExpired Shows the expired-link notice.
 * @param action Server action that sends the link.
 */
export function SignInForm({ next, linkExpired, action }: Props) {
  const [state, submit, pending] = useActionState(
    action,
    INITIAL_SIGN_IN_STATE,
  );
  const [dismissed, setDismissed] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (state.status === "failed") toast.show(SEND_FAILED_COPY);
    if (state.status === "limited") toast.show(state.message);
  }, [state, toast]);

  if (state.status === "sent" && !dismissed) {
    return (
      <section className={styles.card} aria-labelledby="inbox-title">
        <h1 id="inbox-title" className="type-title-1">
          Check your inbox
        </h1>
        <p className={styles.lead}>
          We sent a sign-in link to <strong>{state.email}</strong>. It works for
          24 hours.
        </p>
        <Action emphasis="quiet" onClick={() => setDismissed(true)}>
          Use a different email
        </Action>
      </section>
    );
  }

  return (
    <section className={styles.card} aria-labelledby="sign-in-title">
      <h1 id="sign-in-title" className="type-title-1">
        Sign in to Pawdopt
      </h1>
      {linkExpired && (
        <p role="alert" className={styles.notice}>
          That link has expired. Send a new one.
        </p>
      )}
      <Action
        size="large"
        fit="fill"
        onClick={() => signIn("google", { redirectTo: next })}
      >
        <span className={styles.google}>
          <GoogleMark size={20} />
          Continue with Google
        </span>
      </Action>
      <p className={styles.divider}>or</p>
      <form
        action={(formData) => {
          setDismissed(false);
          submit(formData);
        }}
        className={styles.form}
        noValidate
      >
        <input type="hidden" name="next" value={next} />
        <Field
          label="Email"
          error={state.status === "invalid" ? state.message : undefined}
        >
          <TextInput
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@example.com"
          />
        </Field>
        <Action emphasis="secondary" type="submit" pending={pending} fit="fill">
          Email me a sign-in link
        </Action>
      </form>
    </section>
  );
}
