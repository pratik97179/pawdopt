"use client";

import { useLayoutEffect, useRef } from "react";
import type { Choice } from "../choice";
import {
  useAnchor,
  type Placement,
} from "../../foundations/behaviours/useAnchor";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { Morph } from "../../foundations/motion/Morph";
import { useControllable } from "../../foundations/useControllable";
import { BurstLayer } from "../burst/BurstLayer";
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
 * A word slot inside a sentence. Pressing the word blurs the page behind a
 * halo, keeps the word sharp and bursts its choices out as word bubbles
 * below it. The bubbles are a listbox: arrows move, Enter or Space picks and
 * closes.
 * @param label what the slot is, for assistive tech
 * @param choices the words; the first is chosen when nothing else is
 * @param onValueChange the newly chosen value
 */
export function SentenceChoice<V extends string>({
  label,
  choices,
  value,
  defaultValue,
  onValueChange,
}: Readonly<{
  label: string;
  choices: readonly Choice<V>[];
  value?: NoInfer<V>;
  defaultValue?: NoInfer<V>;
  onValueChange?: (value: NoInfer<V>) => void;
}>) {
  const word = useRef<HTMLButtonElement>(null);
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
    burst: scatter,
    layer,
  } = useBurst({
    trigger: word,
    panel: list,
    options: list,
  });
  const shown = choices.find((c) => c.value === current)?.label ?? "";
  useAnchor(word, ghost, OVER_WORD, mounted);
  useAnchor(word, list, UNDER_WORD, mounted);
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
    close();
  };

  return (
    <span className={styles.slot}>
      <Morph on={shown}>
        <button
          ref={word}
          type="button"
          className={styles.word}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${label}: ${shown}`}
          data-open={open || undefined}
          onClick={() => (open ? close() : show())}
        >
          {shown}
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
              {shown}
            </span>
          </Morph>
          <div
            ref={list}
            role="listbox"
            aria-label={label}
            className={`${burst.panel} ${styles.bubbles}`}
          >
            {choices.map((c) => (
              <button
                key={c.value}
                type="button"
                role="option"
                aria-selected={c.value === current}
                disabled={c.disabled}
                className={styles.bubble}
                onClick={() => pick(c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </BurstLayer>
      ) : null}
    </span>
  );
}
