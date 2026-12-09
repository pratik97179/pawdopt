"use client";

import type { ReactNode } from "react";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  type AwaySpan,
  type CriteriaAnswers,
  type HomeKind,
  type Household,
} from "@/domain/matching/criteria";
import { InlineSelect } from "../primitives/InlineSelect";
import type { Option } from "../primitives/Select";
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

/**
 * The home description as one sentence with three inline choices.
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
    <p className={`type-sentence ${styles.sentence}`}>
      I live in{" "}
      <InlineSelect
        label="Home"
        options={options(HOME_KINDS, HOME_LABELS)}
        value={value.home}
        onChange={(e) => onChange({ home: e.target.value as HomeKind })}
      />{" "}
      with{" "}
      <span className={styles.keep}>
        <InlineSelect
          label="Household"
          options={options(HOUSEHOLDS, HOUSEHOLD_LABELS)}
          value={value.household}
          onChange={(e) => onChange({ household: e.target.value as Household })}
        />
        ,
      </span>{" "}
      and I&apos;m out{" "}
      <InlineSelect
        label="Time away"
        options={options(AWAY_SPANS, AWAY_LABELS)}
        value={value.away}
        onChange={(e) => onChange({ away: e.target.value as AwaySpan })}
      />
      .
    </p>
  );
}
