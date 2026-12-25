import { cloneElement, useId, type ReactElement } from "react";
import { Text } from "../../primitives/Text/Text";
import styles from "./Field.module.css";

type ControlProps = Readonly<{
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}>;

/**
 * A visible label, and a hint or error, around one native control. It gives
 * the control an id (keeping one the control already has), points
 * `aria-describedby` at the note and sets `aria-invalid` on error. Controls
 * used without a Field take `id` and `aria-label` directly.
 * @param label visible name
 * @param hint supporting line under the control
 * @param error replaces the hint and marks the control invalid
 * @param children the control: TextInput, TextArea or Dropdown
 */
export function Field({
  label,
  hint,
  error,
  children,
}: Readonly<{
  label: string;
  hint?: string;
  error?: string;
  children: ReactElement<ControlProps>;
}>) {
  const generated = useId();
  const id = children.props.id ?? generated;
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {cloneElement(children, {
        id,
        "aria-describedby": note ? noteId : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {note ? (
        <Text
          as="p"
          role="caption"
          id={noteId}
          tone={error ? "critical" : "ink-soft"}
        >
          {note}
        </Text>
      ) : null}
    </div>
  );
}
