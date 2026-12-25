"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import {
  useAnchor,
  type Placement,
} from "../../foundations/behaviours/useAnchor";
import { Morph } from "../../foundations/motion/Morph";
import { useControllable } from "../../foundations/useControllable";
import type { Mat } from "../../foundations/tokens/tokens";
import { tintOf } from "../../primitives/Action/Action";
import action from "../../primitives/Action/Action.module.css";
import { Sticker } from "../../primitives/Sticker/Sticker";
import type { StickerChoice } from "../burst/StickerOptions";
import { useStickerBurst } from "../burst/useStickerBurst";
import burst from "../burst/Burst.module.css";
import styles from "./SentenceChoice.module.css";

const OVER_WORD: Placement = { side: "over" };

/**
 * A word slot inside a sentence, stuck on as a sticker with its doodle.
 * Pressing it blurs the page behind a halo, keeps the word sharp and bursts its
 * choices out as photo cards below it. The cards are a listbox: arrows move,
 * Enter or Space pins one and closes.
 * @param label what the slot is, for assistive tech
 * @param choices the words; the first is chosen when nothing else is
 * @param tint colour of the sticker
 * @param onValueChange the newly chosen value
 */
export function SentenceChoice<V extends string>({
  label,
  choices,
  tint = "butter",
  value,
  defaultValue,
  onValueChange,
}: Readonly<{
  label: string;
  choices: readonly StickerChoice<V>[];
  tint?: Mat;
  value?: NoInfer<V>;
  defaultValue?: NoInfer<V>;
  onValueChange?: (value: NoInfer<V>) => void;
}>) {
  const word = useRef<HTMLButtonElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const [current, set] = useControllable<V>({
    value,
    defaultValue: defaultValue ?? choices[0]!.value,
    onChange: onValueChange,
  });
  const { open, mounted, leaving, toggle, render } = useStickerBurst({
    trigger: word,
    label,
    choices,
    value: current,
    onPick: set,
  });
  const chosen = choices.find((c) => c.value === current) ?? choices[0]!;
  const shown = chosen.label;
  useAnchor(word, ghost, OVER_WORD, mounted);

  useLayoutEffect(() => {
    if (!open) return;
    const type = getComputedStyle(word.current!);
    Object.assign(ghost.current!.style, {
      font: type.font,
      letterSpacing: type.letterSpacing,
    });
  }, [open]);

  const look = {
    className: `${action.action} ${styles.word}`,
    "data-tint": tint,
    style: {
      ...tintOf(tint),
      "--action-fill-hover": `var(--mat-${tint})`,
    } as CSSProperties,
  };
  const face = (
    <>
      <span className={styles.doodle}>
        <Sticker name={chosen.sticker} size={56} />
      </span>
      <span className={styles.text}>{shown}</span>
    </>
  );

  return (
    <span className={styles.slot}>
      <Morph on={shown}>
        <button
          ref={word}
          type="button"
          {...look}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${label}: ${shown}`}
          data-open={open || undefined}
          onClick={toggle}
        >
          {face}
        </button>
      </Morph>
      {render(
        <Morph on={shown}>
          <span
            ref={ghost}
            className={`${burst.ghost} ${styles.ghost}`}
            data-closing={leaving || undefined}
            aria-hidden="true"
          >
            <span {...look}>{face}</span>
          </span>
        </Morph>,
      )}
    </span>
  );
}
