"use client";

import { useState, type TextareaHTMLAttributes } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";

type Props = FieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className"> &
  Readonly<{ state?: "focus" }>;

/** Multi-line input; shows a "120 / 500" counter when `maxLength` is set. */
export function TextArea({
  label,
  hint,
  error,
  id,
  state,
  maxLength,
  onChange,
  ...area
}: Props) {
  const [typed, setTyped] = useState(
    String(area.value ?? area.defaultValue ?? "").length,
  );
  const length = area.value === undefined ? typed : String(area.value).length;
  const counter =
    maxLength === undefined ? undefined : (
      <span className={styles.counter}>
        {length} / {maxLength}
      </span>
    );

  return (
    <Field label={label} hint={hint} error={error} id={id} aside={counter}>
      {(aria) => (
        <textarea
          {...area}
          {...aria}
          maxLength={maxLength}
          data-state={state}
          className={styles.control}
          onChange={(event) => {
            setTyped(event.target.value.length);
            onChange?.(event);
          }}
        />
      )}
    </Field>
  );
}
