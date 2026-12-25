"use client";

import { useId, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import styles from "./SuggestInput.module.css";

export type Suggestion = Readonly<{ key: string; label: string; hint?: string }>;

/**
 * A text input with suggestions under it. Typing always works on its own; a
 * suggestion is picked with a tap, or the arrow keys and Enter.
 * @param suggestions what fits the text so far
 * @param onText called with the text as it is typed
 * @param onPick called with the suggestion chosen
 * @param listLabel names the list for screen readers
 */
export function SuggestInput({
  suggestions,
  onText,
  onPick,
  listLabel,
  ...input
}: Readonly<{
  suggestions: readonly Suggestion[];
  onText: (text: string) => void;
  onPick: (suggestion: Suggestion) => void;
  listLabel: string;
}> &
  Omit<InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  const list = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const shown = open && suggestions.length > 0;
  const optionId = (index: number) => `${list}-${index}`;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const reopen = () => {
    setOpen(true);
    setActive(-1);
  };
  const pick = (suggestion: Suggestion) => {
    close();
    onPick(suggestion);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!shown) return;
    const { length } = suggestions;
    if (event.key === "ArrowDown") setActive((active + 1) % length);
    else if (event.key === "ArrowUp") {
      setActive((Math.max(active, 0) - 1 + length) % length);
    } else if (event.key === "Enter") pick(suggestions[Math.max(active, 0)]);
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className={styles.box}>
      <input
        {...input}
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={list}
        aria-activedescendant={
          shown && active >= 0 ? optionId(active) : undefined
        }
        onChange={(event) => {
          reopen();
          onText(event.currentTarget.value);
        }}
        onClick={reopen}
        onBlur={close}
        onKeyDown={onKeyDown}
      />
      {shown && (
        <ul id={list} role="listbox" aria-label={listLabel} className={styles.list}>
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.key}
              id={optionId(index)}
              ref={(option) => {
                if (index === active) option?.scrollIntoView({ block: "nearest" });
              }}
              role="option"
              aria-selected={index === active}
              className={styles.option}
              // Keeps the input focused, so the tap lands before the list closes.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => pick(suggestion)}
            >
              {suggestion.label}
              {suggestion.hint && <small>{suggestion.hint}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
