import type { ChangeEvent, InputHTMLAttributes } from "react";
import styles from "./TextInput.module.css";

type TextInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "style" | "size" | "type"
> &
  Readonly<{
    type?: "text" | "email" | "search" | "tel" | "url" | "password" | "number";
    onValueChange?: (value: string) => void;
  }>;

/**
 * Single-line text control. Native in every way (value or defaultValue,
 * name, autoComplete, validation); it only adds the look and a value
 * callback. Name it with a `Field` label or `aria-label`.
 * @param onValueChange the new text on every edit
 */
export function TextInput({
  type = "text",
  onChange,
  onValueChange,
  ...input
}: TextInputProps) {
  return (
    <input
      {...input}
      type={type}
      className={styles.control}
      onChange={
        onValueChange
          ? (event: ChangeEvent<HTMLInputElement>) => {
              onChange?.(event);
              onValueChange(event.target.value);
            }
          : onChange
      }
    />
  );
}
