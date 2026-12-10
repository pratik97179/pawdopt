import type { SelectHTMLAttributes } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";

export type Option = Readonly<{ value: string; label: string }>;

type Props = FieldProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "className"> &
  Readonly<{ options: readonly Option[]; state?: "focus" }>;

/** Native select with the design-system chevron. */
export function Select({
  label,
  hint,
  error,
  id,
  options,
  state,
  ...select
}: Props) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(aria) => (
        <div className={styles.selectWrap}>
          <select
            {...select}
            {...aria}
            data-state={state}
            className={styles.control}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className={styles.chevron} aria-hidden="true">
            <Icon name="chevron-down" size={20} />
          </span>
        </div>
      )}
    </Field>
  );
}
