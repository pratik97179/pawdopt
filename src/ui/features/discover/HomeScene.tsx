"use client";

import { useId, useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  type CriteriaAnswers,
} from "@/domain/matching/criteria";
import burst from "@/ui/system/compositions/burst/Burst.module.css";
import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import { useStickerBurst } from "@/ui/system/compositions/burst/useStickerBurst";
import { useAnchor, type Placement } from "@/ui/system/foundations/behaviours/useAnchor";
import type { Mat } from "@/ui/system/foundations/tokens/tokens";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { choicesOf, LOOKS } from "./criteriaLooks";
import styles from "./HomeScene.module.css";

const OVER: Placement = { side: "over" };

type Spot = "home" | "household" | "away";

/**
 * One answer: its doodle in the scene and its cut-out word beside it. Pressing either opens the
 * same sticker cards; the doodle is the word's label, so there is one control to tab to.
 * @param scene the scene it belongs to, which the cards open under
 * @param spot which part of the scene it is
 * @param label what the answer is, for assistive tech
 * @param lead words that lead up to it
 * @param tint paper colour whose lettering the word is printed in
 */
function Answer<V extends keyof typeof LOOKS>({
  scene,
  spot,
  label,
  lead,
  tint,
  choices,
  value,
  onPick,
}: Readonly<{
  scene: RefObject<HTMLElement | null>;
  spot: Spot;
  label: string;
  lead?: string;
  tint: Mat;
  choices: readonly StickerChoice<V>[];
  value: V;
  onPick: (value: V) => void;
}>) {
  const id = useId();
  const word = useRef<HTMLButtonElement>(null);
  const doodle = useRef<HTMLLabelElement>(null);
  const wordCopy = useRef<HTMLSpanElement>(null);
  const doodleCopy = useRef<HTMLSpanElement>(null);
  const { open, mounted, toggle, render } = useStickerBurst({
    trigger: word,
    scene,
    label,
    choices,
    value,
    onPick,
  });
  useAnchor(word, wordCopy, OVER, mounted);
  useAnchor(doodle, doodleCopy, OVER, mounted);

  useLayoutEffect(() => {
    if (!open) return;
    const { width, height } = doodle.current!.getBoundingClientRect();
    Object.assign(doodleCopy.current!.style, { width: `${width}px`, height: `${height}px` });
  }, [open]);

  const look = LOOKS[value];
  const picture = <Sticker name={look.sticker} sizes="10rem" />;
  const lettering = {
    className: `${styles.word} cutout`,
    "data-spot": spot,
    "data-long": look.lettered.length > 8 || undefined,
    style: { color: `var(--lettering-${tint})` } as CSSProperties,
  };

  return (
    <>
      <label
        ref={doodle}
        htmlFor={id}
        className={styles.doodle}
        data-spot={spot}
        data-open={open || undefined}
      >
        {picture}
      </label>
      <p className={styles.line}>
        {lead}{" "}
        <button
          ref={word}
          id={id}
          type="button"
          {...lettering}
          data-open={open || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${label}: ${look.words}`}
          onClick={toggle}
        >
          {look.lettered}
        </button>
      </p>
      {render(
        <>
          <span ref={doodleCopy} className={`${burst.ghost} ${styles.copy}`} aria-hidden="true">
            <span className={styles.doodle} data-spot={spot}>
              {picture}
            </span>
          </span>
          <span ref={wordCopy} className={burst.ghost} aria-hidden="true">
            <span {...lettering}>{look.lettered}</span>
          </span>
        </>,
      )}
    </>
  );
}

/**
 * The adopter's home as one little scene of stickers with its words cut out beside it, for a phone.
 * @param value current answers
 * @param onValueChange called with the one answer that changed
 */
export function HomeScene({
  value,
  onValueChange,
}: Readonly<{
  value: CriteriaAnswers;
  onValueChange: (patch: Partial<CriteriaAnswers>) => void;
}>) {
  const scene = useRef<HTMLDivElement>(null);
  return (
    <div ref={scene} className={styles.scene} role="group" aria-label="Your home">
      <Answer
        scene={scene}
        spot="home"
        label="Home"
        tint="sage"
        choices={choicesOf(HOME_KINDS)}
        value={value.home}
        onPick={(home) => onValueChange({ home })}
      />
      <Answer
        scene={scene}
        spot="household"
        label="Household"
        lead="with"
        tint="peach"
        choices={choicesOf(HOUSEHOLDS)}
        value={value.household}
        onPick={(household) => onValueChange({ household })}
      />
      <Answer
        scene={scene}
        spot="away"
        label="Time away"
        lead="out"
        tint="sky"
        choices={choicesOf(AWAY_SPANS)}
        value={value.away}
        onPick={(away) => onValueChange({ away })}
      />
    </div>
  );
}
