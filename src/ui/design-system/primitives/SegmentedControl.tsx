"use client";

import { useState } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import styles from "./Choice.module.css";
import { useRovingGroup } from "./useRovingGroup";

export type Segment = Readonly<{
  value: string;
  label: string;
  icon?: IconName;
}>;

type Props = Readonly<{
  label: string;
  segments: readonly Segment[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  size?: "md" | "sm";
  shape?: "pill" | "square";
}>;

/**
 * Two to four mutually exclusive options with a sliding indicator.
 * @param size "sm" matches the height of filter pills
 * @param shape "square" rounds the corners instead of fully rounding the ends
 */
export function SegmentedControl({
  label,
  segments,
  value,
  defaultValue,
  onChange,
  disabled,
  size = "md",
  shape = "pill",
}: Props) {
  const [own, setOwn] = useState(defaultValue ?? segments[0]?.value);
  const current = value ?? own;
  const index = Math.max(
    0,
    segments.findIndex((s) => s.value === current),
  );
  const pick = (i: number) => {
    const segment = segments[i];
    if (!segment || disabled) return;
    setOwn(segment.value);
    onChange?.(segment.value);
  };
  const group = useRovingGroup(segments.length, index, pick);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={styles.segmented}
      data-disabled={disabled || undefined}
      data-size={size}
      data-shape={shape}
      style={
        {
          "--segments": segments.length,
          "--index": index,
        } as React.CSSProperties
      }
      onKeyDown={group.onKeyDown}
    >
      <span className={styles.indicator} aria-hidden="true" />
      {segments.map((segment, i) => (
        <button
          key={segment.value}
          ref={(el) => {
            group.refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={segment.value === current}
          disabled={disabled}
          tabIndex={group.tabIndexFor(i)}
          className={styles.segment}
          onClick={() => pick(i)}
        >
          {segment.icon && <Icon name={segment.icon} size={16} />}
          {segment.label}
        </button>
      ))}
    </div>
  );
}
