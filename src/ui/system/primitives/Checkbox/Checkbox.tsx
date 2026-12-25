import { useId, type ChangeEvent, type InputHTMLAttributes } from "react";
import { Icon } from "../Icon/Icon";
import styles from "./Checkbox.module.css";

export type CheckProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "style" | "type" | "size" | "role" | "id"
> &
  Readonly<{
    label: string;
    hint?: string;
    error?: string;
    onCheckedChange?: (checked: boolean) => void;
  }>;

/**
 * Wires a labelled checkbox-like input: ids, description and the boolean
 * callback. Checked state stays native (`checked` or `defaultChecked`).
 * @returns props for the input and the note under the label
 */
export function useCheck({
  hint,
  error,
  onChange,
  onCheckedChange,
}: Pick<CheckProps, "hint" | "error" | "onChange" | "onCheckedChange">) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return {
    input: {
      id,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": note ? noteId : undefined,
      onChange: onCheckedChange
        ? (event: ChangeEvent<HTMLInputElement>) => {
            onChange?.(event);
            onCheckedChange(event.target.checked);
          }
        : onChange,
    },
    note: note
      ? { id: noteId, text: note, tone: error ? "error" : "hint" }
      : null,
  } as const;
}

/**
 * Native checkbox with a drawn box, a visible label and an optional hint or
 * error. The whole 44px box is the hit area.
 * @param label visible name
 * @param hint supporting line under the label
 * @param error replaces the hint and marks the box invalid
 * @param onCheckedChange the new checked state on every toggle
 */
export function Checkbox({
  label,
  hint,
  error,
  onChange,
  onCheckedChange,
  ...native
}: CheckProps) {
  const { input, note } = useCheck({ hint, error, onChange, onCheckedChange });
  return (
    <div className={styles.row}>
      <span className={styles.hit}>
        <input {...native} {...input} type="checkbox" className={styles.input} />
        <span className={styles.box} aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
      </span>
      <div className={styles.text}>
        <label htmlFor={input.id}>{label}</label>
        {note && (
          <p id={note.id} className={styles.note} data-tone={note.tone}>
            {note.text}
          </p>
        )}
      </div>
    </div>
  );
}
