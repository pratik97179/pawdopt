import type { InputHTMLAttributes } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";

type Props = FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className" | "size"> &
  Readonly<{ state?: "focus" }>;

/** Single-line input with a visible label, optional hint and error. */
export function TextField({ label, hint, error, id, state, ...input }: Props) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(aria) => (
        <input
          type="text"
          {...input}
          {...aria}
          data-state={state}
          className={styles.control}
        />
      )}
    </Field>
  );
}
