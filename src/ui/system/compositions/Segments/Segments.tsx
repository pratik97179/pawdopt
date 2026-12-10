"use client";

import { useRef, type CSSProperties } from "react";
import type { Choice } from "../choice";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { useControllable } from "../../foundations/useControllable";
import { Icon } from "../../primitives/Icon/Icon";
import styles from "./Segments.module.css";

/**
 * Two to four exclusive modes, always visible, with a tray that springs to
 * the chosen one. A radiogroup and one Tab stop: arrows move and select.
 * @param label the group's accessible name
 * @param choices the modes; the first is chosen when nothing else is
 * @param onValueChange the newly chosen value
 * @param size compact matches filter-pill height
 */
export function Segments<V extends string>({
  label,
  choices,
  value,
  defaultValue,
  onValueChange,
  size = "regular",
  disabled,
}: Readonly<{
  label: string;
  choices: readonly Choice<V>[];
  value?: NoInfer<V>;
  defaultValue?: NoInfer<V>;
  onValueChange?: (value: NoInfer<V>) => void;
  size?: "regular" | "compact";
  disabled?: boolean;
}>) {
  const group = useRef<HTMLDivElement>(null);
  const [current, set] = useControllable<V>({
    value,
    defaultValue: defaultValue ?? choices[0]!.value,
    onChange: onValueChange,
  });
  useRovingFocus(group, !disabled);
  const index = Math.max(
    0,
    choices.findIndex((c) => c.value === current),
  );

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      className={styles.segments}
      data-size={size}
      style={
        { "--segments": choices.length, "--index": index } as CSSProperties
      }
    >
      {choices.map((c) => (
        <button
          key={c.value}
          type="button"
          role="radio"
          aria-checked={c.value === current}
          disabled={disabled || c.disabled}
          className={styles.segment}
          onClick={() => set(c.value)}
        >
          {c.icon ? <Icon name={c.icon} size={16} /> : null}
          {c.label}
        </button>
      ))}
    </div>
  );
}
