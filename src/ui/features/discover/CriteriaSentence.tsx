"use client";

import { Fragment, type ReactNode } from "react";
import {
  AWAY_SPANS,
  HOME_KINDS,
  HOUSEHOLDS,
  type CriteriaAnswers,
} from "@/domain/matching/criteria";
import { SentenceChoice } from "@/ui/system/compositions/SentenceChoice/SentenceChoice";
import { Flow } from "@/ui/system/foundations/motion/Flow";
import { choicesOf } from "./criteriaLooks";
import styles from "./CriteriaSentence.module.css";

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
 * The home description as one sentence with three inline choices, a phrase to
 * a line. Picking a longer or shorter choice springs the word to size and
 * glides the words that change lines.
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
          choices={choicesOf(HOME_KINDS)}
          value={value.home}
          onValueChange={(home) => onValueChange({ home })}
        />{" "}
        <br />
        <Words text="with" />{" "}
        <SentenceChoice
          label="Household"
          tint="peach"
          choices={choicesOf(HOUSEHOLDS)}
          value={value.household}
          onValueChange={(household) => onValueChange({ household })}
        />{" "}
        <br />
        <Words text="and I’m out" />{" "}
        <SentenceChoice
          label="Time away"
          tint="sky"
          choices={choicesOf(AWAY_SPANS)}
          value={value.away}
          onValueChange={(away) => onValueChange({ away })}
        />
      </p>
    </Flow>
  );
}
