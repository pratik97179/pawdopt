"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  useAnchor,
  type Placement,
} from "../../foundations/behaviours/useAnchor";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import { Morph } from "../../foundations/motion/Morph";
import { presets } from "../../foundations/motion/presets";
import { durations } from "../../foundations/tokens/tokens";
import type { Mat } from "../../foundations/tokens/tokens";
import { Action } from "../../primitives/Action/Action";
import { DoodleWord, press } from "../../primitives/DoodleWord/DoodleWord";
import type { StickerName } from "../../primitives/Sticker/names";
import { BurstLayer } from "../burst/BurstLayer";
import { StickerOptions, type StickerChoice } from "../burst/StickerOptions";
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

const MIDDLE: Placement = { side: "middle" };

type Common = Readonly<{
  label: string;
  question: string;
  /** text of the clear button; leave out when there is always an answer */
  clearLabel?: string;
  /** doodle on the trigger, until a single option lends its own */
  sticker: StickerName;
  /** paper colour whose lettering the word is printed in */
  tint: Mat;
  /** for small screens: the word stands under the doodle, and the choices open mid-screen */
  stacked?: boolean;
  /** live line beside the clear button, such as how many results show */
  status?: ReactNode;
}>;

type Options<V extends string> = Common &
  Readonly<{
    choices: readonly StickerChoice<V>[];
    /** trigger text for the picked options; defaults to their labels */
    summarize?: (picked: readonly StickerChoice<V>[]) => string;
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
 * A filter as a doodle and its word, underlined in crayon while it is set.
 * Pressing it blurs the page behind a halo, keeps the doodle and word sharp and bursts the facet's options out of it as photo cards with a doodle
 * and a hint line, or bursts out custom content given as children. Options are a
 * listbox: arrows move, Enter or Space picks; a single facet closes once pinned,
 * a `multiple` one stays open. Clear is offered only while the facet is set,
 * and closes the burst.
 * @param label the facet's name, shown as the word while nothing is set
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
    show,
    close,
    closePinned,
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
  useAnchor(pill, panel, props.stacked ? MIDDLE : UNDER_PILL, mounted);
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
    closePinned();
  };

  const clear = () => {
    if (!options) (props as Panel).onClear();
    else if (options.multiple) options.onValueChange([]);
    else options.onValueChange(null);
    close();
  };

  const face = (
    <DoodleWord
      sticker={picked.length === 1 ? picked[0]!.sticker : props.sticker}
      tint={props.tint}
      stacked={props.stacked}
      chosen={summary !== null && props.clearLabel !== undefined}
    >
      {text}
    </DoodleWord>
  );

  return (
    <>
      <Morph on={text}>
        <button
          ref={pill}
          type="button"
          className={`${press} ${styles.trigger}`}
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
          {!props.stacked && (
            <Morph on={text}>
              <span ref={ghost} className={burst.ghost} aria-hidden="true">
                {face}
              </span>
            </Morph>
          )}
          <div
            ref={panel}
            role={options ? undefined : "dialog"}
            aria-label={options ? undefined : props.label}
            className={`${burst.panel} ${styles.panel}`}
          >
            <p ref={ask} className={`${styles.ask} cutout`}>
              {props.question}
            </p>
            {options ? (
              <StickerOptions
                ref={row}
                label={props.label}
                choices={options.choices}
                multiple={options.multiple}
                isPicked={(v) => picked.some((c) => c.value === v)}
                onPick={pick}
              />
            ) : (
              <div ref={row} className={styles.custom}>
                {(props as Panel).children}
              </div>
            )}
            <div ref={tail} className={styles.tail}>
              {summary !== null && props.clearLabel ? (
                <Action emphasis="quiet" size="small" onClick={clear}>
                  {props.clearLabel}
                </Action>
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
