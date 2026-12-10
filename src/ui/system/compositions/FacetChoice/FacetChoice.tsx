"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Choice } from "../choice";
import {
  useAnchor,
  type Placement,
} from "../../foundations/behaviours/useAnchor";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { Morph } from "../../foundations/motion/Morph";
import { presets } from "../../foundations/motion/presets";
import { durations } from "../../foundations/tokens/tokens";
import { Icon } from "../../primitives/Icon/Icon";
import { BurstLayer } from "../burst/BurstLayer";
import { useBurst } from "../burst/useBurst";
import burst from "../burst/Burst.module.css";
import styles from "./FacetChoice.module.css";

const OVER_PILL: Placement = { side: "over" };
const UNDER_PILL: Placement = {
  side: "below",
  align: "center",
  gap: 0.9,
  edge: 1,
};

/** A facet option: a choice with an optional round photo (an image URL). */
export type FacetOption<V extends string> = Choice<V> &
  Readonly<{ photo?: string }>;

type Common = Readonly<{
  label: string;
  question: string;
  clearLabel: string;
  /** live line beside the clear button, such as how many results show */
  status?: ReactNode;
}>;

type Options<V extends string> = Common &
  Readonly<{
    choices: readonly FacetOption<V>[];
    /** trigger text for the picked options; defaults to their labels */
    summarize?: (picked: readonly FacetOption<V>[]) => string;
  }> &
  (
    | Readonly<{
        multiple?: false;
        value: NoInfer<V | null>;
        onValueChange: (value: NoInfer<V | null>) => void;
      }>
    | Readonly<{
        multiple: true;
        value: readonly V[];
        onValueChange: (value: readonly V[]) => void;
      }>
  );

type Panel = Common &
  Readonly<{
    /** trigger text while the facet is set, null when it is not */
    summary: string | null;
    onClear: () => void;
    children: ReactNode;
  }>;

const defaultSummary = (label: string, picked: readonly { label: string }[]) =>
  picked.length === 1 ? picked[0]!.label : `${label} ${picked.length}`;

/**
 * A filter pill. Pressing it blurs the page behind a halo, keeps the pill
 * sharp and bursts the facet's options out of it as round photos with their
 * hint line, or bursts out custom content given as children. Options are a
 * listbox: arrows move, Enter or Space picks; a single facet closes on pick,
 * a `multiple` one stays open. Clear is offered only while the facet is set,
 * and closes the burst.
 * @param label the facet's name, shown on the pill while nothing is set
 * @param question heading above the options
 * @param clearLabel text of the clear button
 * @param status live line beside the clear button
 */
export function FacetChoice<V extends string>(props: Options<V> | Panel) {
  const pill = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const ask = useRef<HTMLParagraphElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const {
    open,
    mounted,
    leaving,
    show,
    close,
    burst: scatter,
    motion,
    layer,
  } = useBurst({
    trigger: pill,
    panel,
    options: row,
    fades: [ask, tail],
  });
  const options = "choices" in props ? props : null;
  const picked = options
    ? options.choices.filter((c) =>
        options.multiple
          ? options.value.includes(c.value)
          : c.value === options.value,
      )
    : [];
  const summary = options
    ? picked.length > 0
      ? (options.summarize ?? ((p) => defaultSummary(props.label, p)))(picked)
      : null
    : (props as Panel).summary;
  const text = summary ?? props.label;
  useAnchor(pill, ghost, OVER_PILL, mounted);
  useAnchor(pill, panel, UNDER_PILL, mounted);
  useRovingFocus(row, open && options !== null);

  useLayoutEffect(() => {
    if (!open) return;
    scatter(pill.current!.getBoundingClientRect());
    void motion.stagger([ask.current!, tail.current!], presets.descend, {
      step: "loose",
      delay: durations.settle,
    });
  }, [open]);

  const pick = (v: V) => {
    if (!options) return;
    if (options.multiple) {
      const on = options.value.includes(v);
      options.onValueChange(
        on ? options.value.filter((x) => x !== v) : [...options.value, v],
      );
      return;
    }
    options.onValueChange(v);
    close();
  };

  const clear = () => {
    if (!options) (props as Panel).onClear();
    else if (options.multiple) options.onValueChange([]);
    else options.onValueChange(null);
    close();
  };

  const face = (
    <>
      <span className={styles.label}>{text}</span>
      <Icon name="chevron-down" size={14} />
    </>
  );

  return (
    <>
      <Morph on={text}>
        <button
          ref={pill}
          type="button"
          className={styles.pill}
          data-set={summary !== null || undefined}
          data-open={open || undefined}
          aria-haspopup={options ? "listbox" : "dialog"}
          aria-expanded={open}
          aria-label={summary ? `${props.label}: ${summary}` : props.label}
          onClick={() => (open ? close() : show())}
        >
          {face}
        </button>
      </Morph>
      {mounted ? (
        <BurstLayer layer={layer}>
          <Morph on={text}>
            <span
              ref={ghost}
              className={`${burst.ghost} ${styles.pill} ${styles.ghost}`}
              data-closing={leaving || undefined}
              data-set={summary !== null || undefined}
              aria-hidden="true"
            >
              {face}
            </span>
          </Morph>
          <div
            ref={panel}
            role={options ? undefined : "dialog"}
            aria-label={options ? undefined : props.label}
            className={`${burst.panel} ${styles.panel}`}
            data-picked={picked.length > 0 || undefined}
          >
            <p ref={ask} className={styles.ask}>
              {props.question}
            </p>
            {options ? (
              <div
                ref={row}
                role="listbox"
                aria-label={props.label}
                aria-multiselectable={options.multiple || undefined}
                className={styles.row}
              >
                {options.choices.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    role="option"
                    aria-selected={picked.includes(c)}
                    disabled={c.disabled}
                    className={styles.bubble}
                    onClick={() => pick(c.value)}
                  >
                    <span className={styles.photo}>
                      {c.photo ? (
                        <Image
                          src={c.photo}
                          alt=""
                          fill
                          sizes="8rem"
                          className={styles.img}
                        />
                      ) : null}
                      <span className={styles.tick} aria-hidden="true">
                        <Icon name="check" size={16} />
                      </span>
                    </span>
                    <span className={styles.name}>
                      {c.label}
                      {c.hint ? <small>{c.hint}</small> : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div ref={row} className={styles.custom}>
                {(props as Panel).children}
              </div>
            )}
            <div ref={tail} className={styles.tail}>
              {summary !== null ? (
                <button type="button" className={styles.clear} onClick={clear}>
                  {props.clearLabel}
                </button>
              ) : null}
              {props.status ? (
                <span aria-live="polite">{props.status}</span>
              ) : null}
            </div>
          </div>
        </BurstLayer>
      ) : null}
    </>
  );
}
