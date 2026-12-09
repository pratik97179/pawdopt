import { useId, type InputHTMLAttributes } from "react";
import { Icon } from "../icons/Icon";
import styles from "./Toggle.module.css";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className" | "type" | "size"
> &
  Readonly<{ label: string; hint?: string; error?: string; state?: "focus" }>;

/** Native checkbox with a drawn box, visible label and optional hint or error. */
export function Checkbox({ label, hint, error, state, ...input }: Props) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className={styles.row} data-state={state}>
      <span className={styles.box}>
        <input
          {...input}
          id={id}
          type="checkbox"
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
        />
        <span className={styles.mark} aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
      </span>
      <div className={styles.text}>
        <label htmlFor={id}>{label}</label>
        {note && (
          <p id={noteId} className={error ? styles.error : styles.hint}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
