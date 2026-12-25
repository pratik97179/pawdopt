"use client";

import { useLayoutEffect, useRef } from "react";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import {
  AWAY_SPANS,
  DEFAULT_RADIUS_KM,
  HOME_KINDS,
  HOUSEHOLDS,
  type MatchSelection,
} from "@/domain/matching/criteria";
import { LocationPicker } from "@/ui/features/location/LocationPicker";
import burst from "@/ui/system/compositions/burst/Burst.module.css";
import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import { useStickerBurst } from "@/ui/system/compositions/burst/useStickerBurst";
import { useAnchor, type Placement } from "@/ui/system/foundations/behaviours/useAnchor";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { choicesOf, LOOKS } from "../criteriaLooks";
import { Lettering, linesOf, type LetteringTint } from "./Lettering";
import { MapLens } from "./MapLens";
import styles from "./StageAnswers.module.css";

const OVER: Placement = { side: "over" };
/** Width of an answer's doodle in units, the same as in the stylesheet. */
const DOODLE = 92;
const ANSWER_ROOM = 320;
const PLACE_ROOM = 244;

type Spot = "home" | "household" | "away";

/**
 * One answer, a doodle with the words that lead up to it and the answer cut out of paper.
 * Pressing it opens the sticker cards to pick another.
 * @param spot which answer it is
 * @param label what the answer is, for assistive tech
 * @param lead words before the answer
 * @param tint colour of the lettering
 */
function Answer<V extends keyof typeof LOOKS>({
  spot,
  label,
  lead,
  tint,
  choices,
  value,
  onPick,
}: Readonly<{
  spot: Spot;
  label: string;
  lead: string;
  tint: LetteringTint;
  choices: readonly StickerChoice<V>[];
  value: V;
  onPick: (value: V) => void;
}>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const copy = useRef<HTMLSpanElement>(null);
  const { open, mounted, toggle, render } = useStickerBurst({
    trigger,
    label,
    choices,
    value,
    onPick,
  });
  useAnchor(trigger, copy, OVER, mounted);

  // The stand-in is drawn outside the stage, so it is handed the stage's unit.
  useLayoutEffect(() => {
    if (!mounted) return;
    const { width, height } = trigger.current!.getBoundingClientRect();
    copy.current!.style.width = `${width}px`;
    copy.current!.style.height = `${height}px`;
    const unit = trigger.current!.querySelector(`.${styles.doodle}`)!.clientWidth / DOODLE;
    copy.current!.style.setProperty("--u", `${unit}px`);
  }, [mounted]);

  const look = LOOKS[value];
  const face = (
    <>
      <span className={styles.doodle}>
        <Sticker name={look.sticker} sizes="9rem" />
      </span>
      <span className={styles.said}>
        <span className={styles.lead}>{lead}</span>
        <Lettering words={look.words} tint={tint} room={ANSWER_ROOM} />
      </span>
    </>
  );
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.answer}
        data-spot={spot}
        data-tall={linesOf(look.words).length > 1 || undefined}
        data-clear
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${look.words}`}
        onClick={toggle}
      >
        {face}
      </button>
      {render(
        <span ref={copy} className={`${burst.ghost} ${styles.answer}`} data-spot={spot} aria-hidden="true">
          {face}
        </span>,
      )}
    </>
  );
}

/**
 * The adopter's home told in cut-out lettering, one answer under the other, with a magnifying
 * glass over the map beside the place.
 * @param value current answers
 * @param locating whether the adopter's position is still being looked up
 * @param areas neighbourhoods with pets waiting, for the map
 * @param onValueChange called with what changed
 */
export function StageAnswers({
  value,
  locating,
  areas,
  onValueChange,
}: Readonly<{
  value: MatchSelection;
  locating: boolean;
  areas: readonly PetArea[];
  onValueChange: (patch: Partial<MatchSelection>) => void;
}>) {
  return (
    <div className={styles.answers} role="group" aria-label="Your home">
      <Answer
        spot="home"
        label="Home"
        lead="I live in"
        tint="coral"
        choices={choicesOf(HOME_KINDS)}
        value={value.home}
        onPick={(home) => onValueChange({ home })}
      />
      <div className={styles.place} data-clear>
        <LocationPicker
          place={value.place ?? null}
          radiusKm={value.radiusKm ?? DEFAULT_RADIUS_KM}
          locating={locating}
          onChange={onValueChange}
          className={styles.where}
        >
          {(label) => (
            <>
              <span className={styles.lead}>in</span>
              <Lettering words={label} tint="blue" room={PLACE_ROOM} />
            </>
          )}
        </LocationPicker>
        <MapLens place={value.place ?? null} home={LOOKS[value.home].sticker} areas={areas} />
      </div>
      <Answer
        spot="household"
        label="Household"
        lead="with"
        tint="plum"
        choices={choicesOf(HOUSEHOLDS)}
        value={value.household}
        onPick={(household) => onValueChange({ household })}
      />
      <Answer
        spot="away"
        label="Time away"
        lead="and I'm out"
        tint="mustard"
        choices={choicesOf(AWAY_SPANS)}
        value={value.away}
        onPick={(away) => onValueChange({ away })}
      />
    </div>
  );
}
