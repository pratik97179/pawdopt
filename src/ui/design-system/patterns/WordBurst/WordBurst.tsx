"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Option } from "../../primitives/Select";
import { useAnchor, type Placement } from "@/ui/system/foundations/behaviours/useAnchor";
import { useRovingFocus } from "@/ui/system/foundations/behaviours/useRovingFocus";
import { Morph } from "@/ui/system/foundations/motion/Morph";
import { useBurst } from "../useBurst";
import styles from "./WordBurst.module.css";

const OVER_WORD: Placement = { side: "over" };
const UNDER_WORD: Placement = { side: "below", align: "start", gap: 0.75, edge: 1 };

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
  const { open, mounted, leaving, show, close, burst, layer } = useBurst({
    trigger: word,
    panel: list,
    options: list,
    fades: [halo],
  });
  const shown = options.find((o) => o.value === value)?.label ?? "";
  useAnchor(word, ghost, OVER_WORD, mounted);
  useAnchor(word, list, UNDER_WORD, mounted);
  useRovingFocus(list, open);

  useLayoutEffect(() => {
    if (!open) return;
    const type = getComputedStyle(word.current!);
    Object.assign(ghost.current!.style, { font: type.font, letterSpacing: type.letterSpacing });
    burst(word.current!.getBoundingClientRect());
  }, [open]);

  const pick = (next: string) => {
    if (next !== value) onChange(next);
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
      {mounted
        ? createPortal(
            <div {...layer}>
              <div ref={halo} className={styles.halo} aria-hidden="true" />
              <Morph on={shown}>
                <span
                  ref={ghost}
                  className={styles.ghost}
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
                className={styles.burst}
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
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}
