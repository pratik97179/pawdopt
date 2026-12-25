"use client";

import { useRef } from "react";
import type { Choice } from "../choice";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { useControllable } from "../../foundations/useControllable";
import type { Mat } from "../../foundations/tokens/tokens";
import { Action } from "../../primitives/Action/Action";
import type { StickerName } from "../../primitives/Sticker/names";
import styles from "./Segments.module.css";

/** A mode as a sticker button, with its own colour and an optional doodle. */
export type SegmentChoice<V extends string> = Choice<V> &
  Readonly<{ sticker?: StickerName; tint: Mat }>;

/**
 * Two to four exclusive modes as a row of stickers, always visible; the
 * chosen one is orange and stands off the board. A radiogroup and one Tab stop: arrows move and select.
 * @param label the group's accessible name
 * @param choices the modes; the first is chosen when nothing else is
 * @param onValueChange the newly chosen value
 */
export function Segments<V extends string>({
  label,
  choices,
  value,
  defaultValue,
  onValueChange,
  disabled,
}: Readonly<{
  label: string;
  choices: readonly SegmentChoice<V>[];
  value?: NoInfer<V>;
  defaultValue?: NoInfer<V>;
  onValueChange?: (value: NoInfer<V>) => void;
  disabled?: boolean;
}>) {
  const group = useRef<HTMLDivElement>(null);
  const [current, set] = useControllable<V>({
    value,
    defaultValue: defaultValue ?? choices[0]!.value,
    onChange: onValueChange,
  });
  useRovingFocus(group, !disabled);

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      className={styles.segments}
    >
      {choices.map((c) => (
        <Action
          key={c.value}
          role="radio"
          size="small"
          sticker={c.sticker}
          tint={c.tint}
          aria-checked={c.value === current}
          data-set={c.value === current || undefined}
          disabled={disabled || c.disabled}
          onClick={() => set(c.value)}
        >
          {c.label}
        </Action>
      ))}
    </div>
  );
}
