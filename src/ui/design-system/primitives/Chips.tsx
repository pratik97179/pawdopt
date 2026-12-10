"use client";

import { Icon } from "@/ui/system/primitives/Icon/Icon";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import styles from "./Chips.module.css";
import { useRovingGroup } from "./useRovingGroup";

export type ChipOption = Readonly<{
  value: string;
  label: string;
  icon?: IconName;
}>;

/**
 * One choice from a short list, shown as chips that wrap; arrow keys move the choice.
 * @param label accessible name of the group
 * @param options the choices in order
 * @param value the chosen value
 * @param onChange called with the value of the chip picked
 * @param look chips in a row, or tiles with the icon above the label
 */
export function ChipGroup({
  label,
  options,
  value,
  onChange,
  look = "chip",
}: Readonly<{
  label: string;
  options: readonly ChipOption[];
  value: string;
  onChange: (value: string) => void;
  look?: "chip" | "tile";
}>) {
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const pick = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
  };
  const group = useRovingGroup(options.length, selected, pick);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={styles.group}
      data-look={look}
      onKeyDown={group.onKeyDown}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(el) => {
            group.refs.current[index] = el;
          }}
          type="button"
          role="radio"
          aria-checked={index === selected}
          tabIndex={group.tabIndexFor(index)}
          className={styles.chip}
          onClick={() => pick(index)}
        >
          {option.icon && (
            <Icon name={option.icon} size={look === "chip" ? 16 : 24} />
          )}
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A chip that switches one filter on or off.
 * @param label visible name
 * @param icon optional leading icon
 * @param pressed whether the filter is on
 * @param onChange called with the new state
 */
export function ChipToggle({
  label,
  icon,
  pressed,
  onChange,
}: Readonly<{
  label: string;
  icon?: IconName;
  pressed: boolean;
  onChange: (pressed: boolean) => void;
}>) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={styles.chip}
      onClick={() => onChange(!pressed)}
    >
      {icon && <Icon name={icon} size={16} />}
      {label}
    </button>
  );
}
