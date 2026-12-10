import type { ChangeEvent, TextareaHTMLAttributes } from "react";
import styles from "../TextInput/TextInput.module.css";

type TextAreaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "style"
> &
  Readonly<{ onValueChange?: (value: string) => void }>;

/**
 * Multi-line text control with TextInput's look; native otherwise.
 * @param onValueChange the new text on every edit
 */
export function TextArea({ onChange, onValueChange, ...area }: TextAreaProps) {
  return (
    <textarea
      {...area}
      className={styles.control}
      onChange={
        onValueChange
          ? (event: ChangeEvent<HTMLTextAreaElement>) => {
              onChange?.(event);
              onValueChange(event.target.value);
            }
          : onChange
      }
    />
  );
}
