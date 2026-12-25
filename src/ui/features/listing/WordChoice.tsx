"use client";

import { useId, type ReactNode } from "react";
import ask from "./ask.module.css";
import styles from "./WordChoice.module.css";

export type WordOption<T> = Readonly<{ value: T; label: string }>;

/**
 * One question answered by tapping a word. The chosen word goes bold and
 * takes a tick. Native radios underneath carry keyboard and screen reader use.
 * @param question asked above the words, or beside them when `inline`
 * @param quiet leaves the question to screen readers, where the words say it all
 * @param value the chosen answer; one that matches no word leaves all unchosen
 * @param inline puts the question and its words on one line, in even columns
 * @param error shown under the words
 */
export function WordChoice<T extends string | number>({
  question,
  options,
  value,
  onValueChange,
  inline = false,
  quiet = false,
  error,
}: Readonly<{
  question: string;
  options: readonly WordOption<T>[];
  value: T | "";
  onValueChange: (value: T) => void;
  inline?: boolean;
  quiet?: boolean;
  error?: ReactNode;
}>) {
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-label={quiet ? question : undefined}
      aria-labelledby={quiet ? undefined : id}
      aria-describedby={error ? `${id}-error` : undefined}
      className={styles.choice}
      data-inline={inline || undefined}
      data-invalid={error ? true : undefined}
    >
      {!quiet && (
        <span id={id} className={ask.question}>
          {question}
        </span>
      )}
      <div className={styles.words}>
        {options.map((option) => (
          <label key={option.value} className={styles.word}>
            <input
              type="radio"
              name={id}
              checked={option.value === value}
              onChange={() => onValueChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className={ask.error}>
          {error}
        </p>
      )}
    </div>
  );
}
