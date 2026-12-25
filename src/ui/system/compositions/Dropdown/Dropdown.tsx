import type { ChangeEvent, SelectHTMLAttributes } from "react";
import type { Choice } from "../choice";
import { Icon } from "../../primitives/Icon/Icon";
import styles from "./Dropdown.module.css";

type DropdownProps<V extends string> = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className" | "style" | "size" | "multiple" | "value" | "defaultValue"
> &
  Readonly<{
    choices: readonly Choice<V>[];
    value?: NoInfer<V>;
    defaultValue?: NoInfer<V>;
    onValueChange?: (value: NoInfer<V>) => void;
    size?: "regular" | "compact";
  }>;

/**
 * A long list of exclusive choices on the native select, so the platform
 * picker, keyboard and form support come for free. Name it with a `Field`
 * or `aria-label`.
 * @param choices the options; `disabled` ones cannot be picked
 * @param onValueChange the newly chosen value
 * @param size compact sits in a toolbar at filter-pill height
 */
export function Dropdown<V extends string>({
  choices,
  onChange,
  onValueChange,
  size = "regular",
  ...select
}: DropdownProps<V>) {
  return (
    <span className={styles.dropdown} data-size={size}>
      <select
        {...select}
        className={styles.select}
        onChange={
          onValueChange
            ? (event: ChangeEvent<HTMLSelectElement>) => {
                onChange?.(event);
                onValueChange(event.target.value as V);
              }
            : onChange
        }
      >
        {choices.map((c) => (
          <option key={c.value} value={c.value} disabled={c.disabled}>
            {c.label}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={size === "compact" ? 14 : 20} />
    </span>
  );
}
