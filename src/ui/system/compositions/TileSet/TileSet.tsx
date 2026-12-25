"use client";

import { useId, useRef } from "react";
import type { Choice } from "../choice";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { useControllable } from "../../foundations/useControllable";
import { Text } from "../../primitives/Text/Text";
import styles from "./TileSet.module.css";

/**
 * Exclusive options that each need a hint line, under a visible label. A
 * radiogroup and one Tab stop: arrows move and select. With `name` the
 * choice is submitted with its form.
 * @param label visible name of the group
 * @param choices the tiles; each shows its `hint` under the label
 * @param error marks the group invalid and says why
 * @param name form field name for the chosen value
 */
export function TileSet<V extends string>({
  label,
  choices,
  value,
  defaultValue = null,
  onValueChange,
  error,
  name,
}: Readonly<{
  label: string;
  choices: readonly Choice<V>[];
  value?: NoInfer<V | null>;
  defaultValue?: NoInfer<V | null>;
  onValueChange?: (value: NoInfer<V | null>) => void;
  error?: string;
  name?: string;
}>) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const [current, set] = useControllable<V | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  useRovingFocus(group, true);

  return (
    <div className={styles.set}>
      <span id={`${id}-label`} className={styles.label}>
        {label}
      </span>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error ? true : undefined}
        className={styles.tiles}
      >
        {choices.map((c) => (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={c.value === current}
            disabled={c.disabled}
            className={styles.tile}
            onClick={() => set(c.value)}
          >
            <span className={styles.name}>{c.label}</span>
            {c.hint ? <span className={styles.hint}>{c.hint}</span> : null}
          </button>
        ))}
      </div>
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
      {error ? (
        <Text as="p" role="caption" tone="critical" id={`${id}-error`}>
          {error}
        </Text>
      ) : null}
    </div>
  );
}
