"use client";

import { useState, type ChangeEvent } from "react";
import type { Option } from "./Select";
import styles from "./InlineSelect.module.css";

type Props = Readonly<{
  label: string;
  options: readonly Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  invalid?: boolean;
  state?: "focus";
}>;

/**
 * Sentence-filter slot: accent text, underline and chevron around a native select.
 * @param label Accessible name, since the slot sits inside a sentence.
 */
export function InlineSelect({
  label,
  options,
  value,
  defaultValue,
  onChange,
  disabled,
  invalid,
  state,
}: Props) {
  const [picked, setPicked] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? picked;
  const shown = options.find((o) => o.value === current)?.label ?? "";

  return (
    <span
      className={styles.slot}
      data-state={state}
      data-disabled={disabled || undefined}
    >
      <span className={styles.sizer} aria-hidden="true">
        {shown}
      </span>
      <select
        aria-label={label}
        aria-invalid={invalid || undefined}
        className={styles.select}
        value={current}
        disabled={disabled}
        onChange={(event) => {
          setPicked(event.target.value);
          onChange?.(event);
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </span>
  );
}
