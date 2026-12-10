"use client";

import { useRef } from "react";
import type { Choice } from "../choice";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { useControllable } from "../../foundations/useControllable";
import { Icon } from "../../primitives/Icon/Icon";
import styles from "./ChipSet.module.css";

type Shared<V extends string> = Readonly<{
  label: string;
  choices: readonly Choice<V>[];
}>;

type Single<V extends string> = Shared<V> &
  Readonly<{
    multiple?: false;
    value?: NoInfer<V | null>;
    defaultValue?: NoInfer<V | null>;
    onValueChange?: (value: NoInfer<V | null>) => void;
  }>;

type Multiple<V extends string> = Shared<V> &
  Readonly<{
    multiple: true;
    value?: readonly V[];
    defaultValue?: readonly V[];
    onValueChange?: (value: readonly V[]) => void;
  }>;

/**
 * Scannable tags that wrap. Single: a radiogroup where arrows move and
 * select. Multiple: a group of pressed toggles where arrows move and Space
 * toggles. Either way one Tab stop.
 * @param label the group's accessible name
 * @param choices the tags
 * @param multiple whether several can be on at once
 */
export function ChipSet<V extends string>(props: Single<V> | Multiple<V>) {
  return props.multiple ? <Toggles {...props} /> : <Radios {...props} />;
}

function Radios<V extends string>({
  label,
  choices,
  value,
  defaultValue = null,
  onValueChange,
}: Single<V>) {
  const group = useRef<HTMLDivElement>(null);
  const [current, set] = useControllable<V | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  useRovingFocus(group, true);
  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      className={styles.chips}
    >
      {choices.map((c) => (
        <button
          key={c.value}
          type="button"
          role="radio"
          aria-checked={c.value === current}
          disabled={c.disabled}
          className={styles.chip}
          onClick={() => set(c.value)}
        >
          {c.icon ? <Icon name={c.icon} size={16} /> : null}
          {c.label}
        </button>
      ))}
    </div>
  );
}

function Toggles<V extends string>({
  label,
  choices,
  value,
  defaultValue = [],
  onValueChange,
}: Multiple<V>) {
  const group = useRef<HTMLDivElement>(null);
  const [current, set] = useControllable<readonly V[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  useRovingFocus(group, true);
  const toggle = (v: V) =>
    set(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  return (
    <div ref={group} role="group" aria-label={label} className={styles.chips}>
      {choices.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-pressed={current.includes(c.value)}
          disabled={c.disabled}
          className={styles.chip}
          onClick={() => toggle(c.value)}
        >
          {c.icon ? <Icon name={c.icon} size={16} /> : null}
          {c.label}
        </button>
      ))}
    </div>
  );
}
