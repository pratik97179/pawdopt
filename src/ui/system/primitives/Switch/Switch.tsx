import { useCheck, type CheckProps } from "../Checkbox/Checkbox";
import row from "../Checkbox/Checkbox.module.css";
import styles from "./Switch.module.css";

/**
 * On/off switch: a native checkbox with `role="switch"`, so the browser
 * reports its checked state. Takes effect at once, unlike a form checkbox.
 * @param label visible name
 * @param hint supporting line under the label
 * @param onCheckedChange the new on/off state on every toggle
 */
export function Switch({
  label,
  hint,
  error,
  onChange,
  onCheckedChange,
  ...native
}: CheckProps) {
  const { input, note } = useCheck({ hint, error, onChange, onCheckedChange });
  return (
    <div className={row.row}>
      <span className={row.hit}>
        <input
          {...native}
          {...input}
          type="checkbox"
          role="switch"
          className={row.input}
        />
        <span className={styles.track} aria-hidden="true" />
      </span>
      <div className={row.text}>
        <label htmlFor={input.id}>{label}</label>
        {note && (
          <p id={note.id} className={row.note} data-tone={note.tone}>
            {note.text}
          </p>
        )}
      </div>
    </div>
  );
}
