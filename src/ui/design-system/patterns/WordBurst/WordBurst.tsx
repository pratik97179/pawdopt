"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Option } from "../../primitives/Select";
import { useAnchor, type Placement } from "@/ui/system/foundations/behaviours/useAnchor";
import { Morph } from "@/ui/system/foundations/motion/Morph";
import { useBurst } from "../useBurst";
import styles from "./WordBurst.module.css";

const OVER_WORD: Placement = { side: "over" };
const UNDER_WORD: Placement = { side: "below", align: "start", gap: 0.75, edge: 1 };
/** How long the picked option shows before the burst closes, in ms. */
const SETTLE_MS = 280;

/**
 * A choice inside a sentence. Clicking the word blurs the page behind a halo,
 * keeps the word in focus and bursts its options out as pills below it.
 * @param label what the choice is, for assistive tech
 * @param options the choices
 * @param value the chosen option's value
 * @param onChange called with the newly chosen value
 */
export function WordBurst({
  label,
  options,
  value,
  onChange,
}: Readonly<{
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}>) {
  const word = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const { open, closing, show, close, burst, move } = useBurst(word, list, [halo]);
  const shown = options.find((o) => o.value === value)?.label ?? "";
  useAnchor(word, ghost, OVER_WORD, open);
  useAnchor(word, list, UNDER_WORD, open);

  useLayoutEffect(() => {
    if (!open) return;
    const type = getComputedStyle(word.current!);
    Object.assign(ghost.current!.style, { font: type.font, letterSpacing: type.letterSpacing });
    burst(word.current!.getBoundingClientRect());
    list.current!
      .querySelector<HTMLElement>('[aria-selected="true"]')
      ?.focus({ preventScroll: true });
  }, [open]);

  const pick = (next: string) => {
    if (next !== value) onChange(next);
    window.setTimeout(() => void close(), SETTLE_MS);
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
          onClick={() => (open ? void close() : show())}
        >
          {shown}
        </button>
      </Morph>
      {open
        ? createPortal(
            <>
              <div ref={halo} className={styles.halo} aria-hidden="true" onClick={() => void close()} />
              <Morph on={shown}>
                <span
                  ref={ghost}
                  className={styles.ghost}
                  data-closing={closing || undefined}
                  aria-hidden="true"
                >
                  {shown}
                </span>
              </Morph>
              <div
                ref={list}
                role="listbox"
                aria-label={label}
                className={styles.burst}
                onKeyDown={move}
              >
                {options.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    role="option"
                    aria-selected={o.value === value}
                    className={styles.option}
                    onClick={() => pick(o.value)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </>,
            document.body,
          )
        : null}
    </span>
  );
}
