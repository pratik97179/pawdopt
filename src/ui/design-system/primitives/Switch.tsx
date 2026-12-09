"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import styles from "./Toggle.module.css";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className" | "type" | "size" | "role"
> &
  Readonly<{ label: string; hint?: string; state?: "focus" }>;

/** On/off switch built on a native checkbox with role="switch". */
export function Switch({
  label,
  hint,
  state,
  checked,
  defaultChecked,
  onChange,
  ...input
}: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [own, setOwn] = useState(defaultChecked ?? false);
  const on = checked ?? own;

  return (
    <div className={styles.row} data-state={state}>
      <span className={styles.track}>
        <input
          {...input}
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={on}
          checked={on}
          className={styles.input}
          aria-describedby={hint ? hintId : undefined}
          onChange={(event) => {
            setOwn(event.target.checked);
            onChange?.(event);
          }}
        />
        <span className={styles.thumb} aria-hidden="true" />
      </span>
      <div className={styles.text}>
        <label htmlFor={id}>{label}</label>
        {hint && (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
