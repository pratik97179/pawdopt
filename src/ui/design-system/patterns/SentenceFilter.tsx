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
import { Flow } from "@/ui/system/foundations/motion/Flow";
import type { Option } from "../primitives/Select";
import { WordBurst } from "./WordBurst/WordBurst";
import styles from "./SentenceFilter.module.css";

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

const options = <K extends string>(
  keys: readonly K[],
  labels: Record<K, string>,
): Option[] => keys.map((value) => ({ value, label: labels[value] }));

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
 * @param onChange called with the one answer that changed
 */
export function SentenceFilter({
  value,
  onChange,
}: Readonly<{
  value: CriteriaAnswers;
  onChange: (patch: Partial<CriteriaAnswers>) => void;
}>): ReactNode {
  return (
    <Flow>
      <p className={`type-sentence ${styles.sentence}`}>
        <Words text="I live in" />{" "}
        <WordBurst
          label="Home"
          options={options(HOME_KINDS, HOME_LABELS)}
          value={value.home}
          onChange={(next) => onChange({ home: next as HomeKind })}
        />{" "}
        <Words text="with" />{" "}
        <span className={styles.keep}>
          <WordBurst
            label="Household"
            options={options(HOUSEHOLDS, HOUSEHOLD_LABELS)}
            value={value.household}
            onChange={(next) => onChange({ household: next as Household })}
          />
          ,
        </span>{" "}
        <Words text="and I’m out" />{" "}
        <span className={styles.keep}>
          <WordBurst
            label="Time away"
            options={options(AWAY_SPANS, AWAY_LABELS)}
            value={value.away}
            onChange={(next) => onChange({ away: next as AwaySpan })}
          />
          .
        </span>
      </p>
    </Flow>
  );
}
