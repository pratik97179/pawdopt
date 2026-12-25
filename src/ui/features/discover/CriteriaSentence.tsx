"use client";

import { Fragment, type ReactNode } from "react";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  type AwaySpan,
  type CriteriaAnswers,
  type HomeKind,
  type Household,
} from "@/domain/matching/criteria";
import type { StickerChoice } from "@/ui/system/compositions/burst/StickerOptions";
import { SentenceChoice } from "@/ui/system/compositions/SentenceChoice/SentenceChoice";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import styles from "./CriteriaSentence.module.css";

const HOME_LABELS: Record<HomeKind, string> = {
  flat: "a flat",
  house: "a house with a garden",
};
const HOUSEHOLD_LABELS: Record<Household, string> = {
  adults: "just adults",
  kids: "kids",
  cat: "a cat",
  dog: "another dog",
};
const AWAY_LABELS: Record<AwaySpan, string> = {
  few_hours: "a few hours",
  most_of_day: "most of the day",
};
const STICKERS: Record<HomeKind | Household | AwaySpan, StickerName> = {
  flat: "flat",
  house: "garden",
  adults: "adults",
  kids: "kids",
  cat: "cat",
  dog: "dog",
  few_hours: "few",
  most_of_day: "most",
};

const choices = <K extends keyof typeof STICKERS>(
  keys: readonly K[],
  labels: Record<K, string>,
): StickerChoice<K>[] =>
  keys.map((value) => ({ value, label: labels[value], sticker: STICKERS[value] }));

/** Each word as its own box, so `Flow` can glide it when line breaks move. */
function Words({ text }: Readonly<{ text: string }>) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className={styles.word}>{word}</span>
    </Fragment>
  ));
}

/**
 * The home description as one sentence with three inline choices. Picking a
 * longer or shorter choice springs the word to size and glides the words
 * that change lines.
 * @param value current answers
 * @param onValueChange called with the one answer that changed
 */
export function CriteriaSentence({
  value,
  onValueChange,
}: Readonly<{
  value: CriteriaAnswers;
  onValueChange: (patch: Partial<CriteriaAnswers>) => void;
}>): ReactNode {
  return (
    <Flow>
      <p className={styles.sentence}>
        <Words text="I live in" />{" "}
        <SentenceChoice
          label="Home"
          tint="sage"
          choices={choices(HOME_KINDS, HOME_LABELS)}
          value={value.home}
          onValueChange={(home) => onValueChange({ home })}
        />{" "}
        <br className={styles.turn} />
        <Words text="with" />{" "}
        <span className={styles.keep}>
          <SentenceChoice
            label="Household"
            tint="peach"
            choices={choices(HOUSEHOLDS, HOUSEHOLD_LABELS)}
            value={value.household}
            onValueChange={(household) => onValueChange({ household })}
          />
          <span className={styles.mark}>,</span>
        </span>{" "}
        <br className={styles.turn} />
        <Words text="and I’m out" />{" "}
        <span className={styles.keep}>
          <SentenceChoice
            label="Time away"
            tint="sky"
            choices={choices(AWAY_SPANS, AWAY_LABELS)}
            value={value.away}
            onValueChange={(away) => onValueChange({ away })}
          />
          <span className={styles.mark}>.</span>
        </span>
      </p>
    </Flow>
  );
}
