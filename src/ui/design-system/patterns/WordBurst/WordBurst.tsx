"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Option } from "../../primitives/Select";
import { burstOut, springWidth } from "../../motion";
import { useBurst } from "../useBurst";
import styles from "./WordBurst.module.css";

/** Gap between the word and its options, and the viewport edge margin, in rem. */
const GAP_REM = 0.75;
const EDGE_REM = 1;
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
  const lastWidth = useRef(0);
  const { open, show, close, move } = useBurst(word, list, [halo, ghost]);
  const shown = options.find((o) => o.value === value)?.label ?? "";

  useLayoutEffect(() => {
    const el = word.current!;
    if (lastWidth.current) springWidth(el, lastWidth.current);
    lastWidth.current = el.offsetWidth;
  }, [shown]);

  useLayoutEffect(() => {
    if (!open) return;
    const from = word.current!.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const type = getComputedStyle(word.current!);
    Object.assign(ghost.current!.style, {
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      font: type.font,
      letterSpacing: type.letterSpacing,
    });
    const el = list.current!;
    const edge = EDGE_REM * rem;
    el.style.maxWidth = `${innerWidth - 2 * edge}px`;
    const below = from.bottom + GAP_REM * rem;
    const fits = below + el.offsetHeight <= innerHeight - edge;
    el.style.top = `${fits ? below : from.top - GAP_REM * rem - el.offsetHeight}px`;
    el.style.left = `${Math.max(edge, Math.min(from.left, innerWidth - edge - el.offsetWidth))}px`;
    burstOut([...el.children], from);
    el.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
  }, [open]);

  const pick = (next: string) => {
    if (next !== value) onChange(next);
    window.setTimeout(() => void close(), SETTLE_MS);
  };

  return (
    <span className={styles.slot}>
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
      {open
        ? createPortal(
            <>
              <div ref={halo} className={styles.halo} aria-hidden="true" onClick={() => void close()} />
              <span ref={ghost} className={styles.ghost} aria-hidden="true">
                {shown}
              </span>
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
