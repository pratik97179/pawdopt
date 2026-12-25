"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import {
  useAnchor,
  type Placement,
} from "../../foundations/behaviours/useAnchor";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { Morph } from "../../foundations/motion/Morph";
import { useControllable } from "../../foundations/useControllable";
import type { Mat } from "../../foundations/tokens/tokens";
import action from "../../primitives/Action/Action.module.css";
import { Sticker } from "../../primitives/Sticker/Sticker";
import { BurstLayer } from "../burst/BurstLayer";
import { StickerOptions, type StickerChoice } from "../burst/StickerOptions";
import { useBurst } from "../burst/useBurst";
import burst from "../burst/Burst.module.css";
import styles from "./SentenceChoice.module.css";

const OVER_WORD: Placement = { side: "over" };
const UNDER_WORD: Placement = {
  side: "below",
  align: "start",
  gap: 0.75,
  edge: 1,
};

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
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const [current, set] = useControllable<V>({
    value,
    defaultValue: defaultValue ?? choices[0]!.value,
    onChange: onValueChange,
  });
  const {
    open,
    mounted,
    leaving,
    show,
    close,
    closePinned,
    burst: scatter,
    layer,
  } = useBurst({
    trigger: word,
    panel,
    options: list,
  });
  const chosen = choices.find((c) => c.value === current) ?? choices[0]!;
  const shown = chosen.label;
  useAnchor(word, ghost, OVER_WORD, mounted);
  useAnchor(word, panel, UNDER_WORD, mounted);
  useRovingFocus(list, open);

  useLayoutEffect(() => {
    if (!open) return;
    const type = getComputedStyle(word.current!);
    Object.assign(ghost.current!.style, {
      font: type.font,
      letterSpacing: type.letterSpacing,
    });
    scatter(word.current!.getBoundingClientRect());
  }, [open]);

  const pick = (next: V) => {
    set(next);
    closePinned();
  };

  const look = {
    className: `${action.action} ${styles.word}`,
    "data-emphasis": "primary",
    style: {
      "--action-fill": `var(--mat-${tint})`,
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
          onClick={() => (open ? close() : show())}
        >
          {face}
        </button>
      </Morph>
      {mounted ? (
        <BurstLayer layer={layer}>
          <Morph on={shown}>
            <span
              ref={ghost}
              className={`${burst.ghost} ${styles.ghost}`}
              data-closing={leaving || undefined}
              aria-hidden="true"
            >
              <span {...look}>{face}</span>
            </span>
          </Morph>
          <div ref={panel} className={burst.panel}>
            <StickerOptions
              ref={list}
              label={label}
              choices={choices}
              isPicked={(v) => v === current}
              onPick={pick}
            />
          </div>
        </BurstLayer>
      ) : null}
    </span>
  );
}
