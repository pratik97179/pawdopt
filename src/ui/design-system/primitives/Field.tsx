import { useId, type ReactNode } from "react";
import styles from "./Field.module.css";

export type FieldProps = Readonly<{
  label: string;
  hint?: string;
  error?: string;
  id?: string;
}>;

export type ControlProps = Readonly<{
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
}>;

/**
 * Label, hint and error shell shared by the text-like inputs.
 * @param children Receives the id and aria props the control must spread.
 * @param aside Optional text aligned right of the hint, such as a counter.
 */
export function Field({
  label,
  hint,
  error,
  id,
  aside,
  children,
}: FieldProps &
  Readonly<{
    aside?: ReactNode;
    children: (props: ControlProps) => ReactNode;
  }>) {
  const generated = useId();
  const controlId = id ?? generated;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={controlId} className={styles.label}>
        {label}
      </label>
      {children({
        id: controlId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      <div className={styles.meta}>
        <div className={styles.messages}>
          {hint && (
            <p id={hintId} className={styles.hint}>
              {hint}
            </p>
          )}
          {error && (
            <p id={errorId} className={styles.error}>
              {error}
            </p>
          )}
        </div>
        {aside}
      </div>
    </div>
  );
}
