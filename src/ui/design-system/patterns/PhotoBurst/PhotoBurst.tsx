"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Icon } from "../../icons/Icon";
import { useAnchor, type Placement } from "@/ui/system/foundations/behaviours/useAnchor";
import { Morph } from "@/ui/system/foundations/motion/Morph";
import { presets } from "@/ui/system/foundations/motion/presets";
import { durations } from "@/ui/system/foundations/tokens/tokens";
import { useBurst } from "../useBurst";
import styles from "./PhotoBurst.module.css";

const OVER_PILL: Placement = { side: "over" };
const UNDER_PILL: Placement = { side: "below", align: "center", gap: 0.9, edge: 1 };
/** How long a single pick shows before the burst closes, in ms. */
const SETTLE_MS = 520;

export type PhotoChoice = Readonly<{
  id: string;
  label: string;
  detail: string;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
  selected: boolean;
}>;

/**
 * A filter pill whose choices are pet photos. Clicking it blurs the page
 * behind a halo, keeps the pill sharp and bursts round photos out of it.
 * A single choice closes after it is picked; a multiple one stays open.
 * Given children instead of choices, it bursts those out, one by one.
 * @param label the filter's name, shown when nothing is chosen
 * @param value the chosen value's label, or null
 * @param question heading above the photos
 * @param clearLabel text of the button that clears the filter
 * @param multi whether several choices can be on at once
 * @param choices the photos to choose from
 * @param children content shown in place of the photos, such as a slider
 * @param summary what the current filters show, under the photos
 * @param onToggle called with the picked choice's id
 * @param onClear called to clear the filter
 */
export function PhotoBurst({
  label,
  value,
  question,
  clearLabel,
  multi,
  choices = [],
  children,
  summary,
  onToggle,
  onClear,
}: Readonly<{
  label: string;
  value: string | null;
  question: string;
  clearLabel: string;
  multi: boolean;
  choices?: readonly PhotoChoice[];
  children?: ReactNode;
  summary: ReactNode;
  onToggle?: (id: string) => void;
  onClear: () => void;
}>) {
  const pill = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const ask = useRef<HTMLParagraphElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const { open, closing, show, close, burst, motion, move } = useBurst(pill, row, [
    halo,
    ask,
    tail,
  ]);
  const picked = value !== null;
  const text = value ?? label;
  useAnchor(pill, ghost, OVER_PILL, open);
  useAnchor(pill, panel, UNDER_PILL, open);

  useLayoutEffect(() => {
    if (!open) return;
    burst(pill.current!.getBoundingClientRect());
    void motion.stagger([ask.current!, tail.current!], presets.descend, {
      step: "loose",
      delay: durations.settle,
    });
    const first = row.current!.querySelector<HTMLElement>(
      '[aria-checked="true"], [role="slider"]',
    );
    (first ?? (row.current!.firstElementChild as HTMLElement | null))?.focus({
      preventScroll: true,
    });
  }, [open]);

  const pick = (id: string) => {
    onToggle?.(id);
    if (!multi) window.setTimeout(() => void close(), SETTLE_MS);
  };

  return (
    <>
      <Morph on={text}>
        <button
          ref={pill}
          type="button"
          className={styles.pill}
          data-set={value !== null || undefined}
          data-open={open || undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={value ? `${label}: ${value}` : label}
          onClick={() => (open ? void close() : show())}
        >
          <span className={styles.label}>{text}</span>
          <Icon name="chevron-down" size={14} />
        </button>
      </Morph>
      {open
        ? createPortal(
            <>
              <div
                ref={halo}
                className={styles.halo}
                aria-hidden="true"
                onClick={() => void close()}
              />
              <Morph on={text}>
                <span
                  ref={ghost}
                  className={styles.ghost}
                  data-closing={closing || undefined}
                  data-set={value !== null || undefined}
                  aria-hidden="true"
                >
                  <span className={styles.label}>{text}</span>
                  <Icon name="chevron-down" size={14} />
                </span>
              </Morph>
              <div
                ref={panel}
                role="dialog"
                aria-label={label}
                className={styles.burst}
                data-picked={picked || undefined}
              >
                <p ref={ask} className={styles.ask}>
                  {question}
                </p>
                {children ? (
                  <div ref={row} className={styles.stack}>
                    {children}
                  </div>
                ) : (
                  <div
                    ref={row}
                    role={multi ? "group" : "radiogroup"}
                    aria-label={label}
                    className={styles.row}
                    onKeyDown={move}
                  >
                    {choices.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        role={multi ? "checkbox" : "radio"}
                        aria-checked={c.selected}
                        className={styles.bubble}
                        onClick={() => pick(c.id)}
                      >
                        <span className={styles.photo}>
                          {c.photo && (
                            <Image
                              src={photoVariantPath(c.photo.pathBase, 320)}
                              alt=""
                              fill
                              sizes="8rem"
                              className={styles.img}
                            />
                          )}
                          <span className={styles.tick} aria-hidden="true">
                            <Icon name="check" size={16} />
                          </span>
                        </span>
                        <span className={styles.name}>
                          {c.label}
                          <small>{c.detail}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                <div ref={tail} className={styles.tail}>
                  <button
                    type="button"
                    className={styles.clear}
                    disabled={!picked}
                    onClick={onClear}
                  >
                    {clearLabel}
                  </button>
                  <span aria-live="polite">{summary}</span>
                </div>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
