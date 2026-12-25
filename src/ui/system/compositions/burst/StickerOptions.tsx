"use client";

import type { Ref } from "react";
import { mats } from "../../foundations/tokens/tokens";
import { Print } from "../../primitives/Print/Print";
import type { StickerName } from "../../primitives/Sticker/names";
import { Sticker } from "../../primitives/Sticker/Sticker";
import type { Choice } from "../choice";
import styles from "./StickerOptions.module.css";

/** A choice shown as a photo card with a doodle on it. */
export type StickerChoice<V extends string> = Choice<V> &
  Readonly<{ sticker: StickerName }>;

const TURNS = [-2, 1.4, -1.2, 1.8, -0.8, 2.2] as const;

/**
 * The options of a burst as photo cards, each with a doodle, its label and a
 * hint line. A chosen card is held up by a pin. A listbox: the caller gives it
 * roving focus and handles picks.
 * @param ref the row, whose children are the options
 * @param label what is being chosen, for assistive tech
 * @param isPicked whether an option is chosen
 * @param multiple more than one can be chosen
 * @param compact all cards share one row of the parent, for a list among others
 */
export function StickerOptions<V extends string>({
  ref,
  label,
  choices,
  isPicked,
  onPick,
  multiple = false,
  compact = false,
}: Readonly<{
  ref: Ref<HTMLDivElement>;
  label: string;
  choices: readonly StickerChoice<V>[];
  isPicked: (value: V) => boolean;
  onPick: (value: V) => void;
  multiple?: boolean;
  compact?: boolean;
}>) {
  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      className={styles.options}
      data-pairs={(!compact && choices.length === 4) || undefined}
      data-compact={compact || undefined}
    >
      {choices.map((c, i) => (
        <button
          key={c.value}
          type="button"
          role="option"
          aria-selected={isPicked(c.value)}
          disabled={c.disabled}
          className={styles.option}
          onClick={() => onPick(c.value)}
        >
          <Print
            as="span"
            media={<Sticker name={c.sticker} />}
            mat={mats[i % mats.length]}
            turn={TURNS[i % TURNS.length]}
            picked={isPicked(c.value)}
          >
            <span className={styles.name}>{c.label}</span>
            {c.hint ? <span className={styles.hint}>{c.hint}</span> : null}
          </Print>
        </button>
      ))}
    </div>
  );
}
