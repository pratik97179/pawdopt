"use client";

import type { ReactNode } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./Counter.module.css";

/**
 * A minus and a plus around a number.
 * @param less names the minus for screen readers
 * @param more names the plus for screen readers
 * @param onStep called with -1 or 1
 * @param children the number, as text or as an input
 * @param after what follows the plus, such as the unit
 */
export function Counter({
  less,
  more,
  onStep,
  children,
  after,
}: Readonly<{
  less: string;
  more: string;
  onStep: (by: -1 | 1) => void;
  children: ReactNode;
  after?: ReactNode;
}>) {
  return (
    <div className={styles.counter}>
      <Action emphasis="secondary" size="small" aria-label={less} onClick={() => onStep(-1)}>
        −
      </Action>
      {children}
      <Action emphasis="secondary" size="small" aria-label={more} onClick={() => onStep(1)}>
        +
      </Action>
      {after && <div className={styles.after}>{after}</div>}
    </div>
  );
}

/** The number inside a Counter, open to typing. */
export function CounterInput({
  value,
  decimal = false,
  onValueChange,
  ...input
}: Readonly<{
  id: string;
  value: string;
  decimal?: boolean;
  onValueChange: (value: string) => void;
  "aria-label": string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}>) {
  return (
    <input
      {...input}
      className={styles.input}
      inputMode={decimal ? "decimal" : "numeric"}
      autoComplete="off"
      maxLength={decimal ? 5 : 3}
      placeholder="0"
      value={value}
      onChange={({ currentTarget }) =>
        onValueChange(
          currentTarget.value
            .replace(",", ".")
            .replace(decimal ? /[^\d.]/g : /\D/g, ""),
        )
      }
    />
  );
}
