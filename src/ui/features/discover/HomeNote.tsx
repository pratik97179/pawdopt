"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { fitText } from "@/ui/pets/MatchCount/MatchCount";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { CriteriaSentence } from "./CriteriaSentence";
import { LOOKS } from "./criteriaLooks";
import styles from "./HomeNote.module.css";

/**
 * The torn, folded note about the adopter's home: the sentence, the count and a link to every
 * fitting pet. On a phone it is folded to the count and the answers in brief; Change unfolds the
 * sentence over what lies below, which keeps its place and rests until the note is folded again.
 * @param value current answers
 * @param onValueChange called with the one answer that changed
 * @param count how many pets fit
 * @param status the live count, announced when it changes
 * @param href where every fitting pet is listed
 * @param onOpenChange told when the note unfolds and when it is folded again; must be stable
 */
export function HomeNote({
  value,
  onValueChange,
  count,
  status,
  href,
  onOpenChange,
}: Readonly<{
  value: CriteriaAnswers;
  onValueChange: (patch: Partial<CriteriaAnswers>) => void;
  count: number;
  status: ReactNode;
  href: string;
  onOpenChange: (open: boolean) => void;
}>) {
  /** Height of the folded note while it is open, so the page does not move under it. */
  const [held, setHeld] = useState<number | null>(null);
  const note = useRef<HTMLDivElement>(null);
  const sentence = useRef<HTMLDivElement>(null);
  const change = useRef<HTMLButtonElement>(null);
  const open = held !== null;

  useEffect(() => {
    onOpenChange(open);
    if (!open) return;
    const roomy = matchMedia("(width >= 47.5rem)");
    const unhold = () => setHeld(null);
    roomy.addEventListener("change", unhold);
    return () => roomy.removeEventListener("change", unhold);
  }, [open, onOpenChange]);

  const unfold = () => {
    flushSync(() => setHeld(note.current!.offsetHeight));
    sentence.current?.querySelector("button")?.focus({ preventScroll: true });
  };
  const fold = () => {
    flushSync(() => setHeld(null));
    change.current?.focus({ preventScroll: true });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // The choices open in a portal, whose keys also bubble to here.
    const mine = event.currentTarget.contains(event.target as Node);
    if (open && mine && event.key === "Escape") fold();
  };

  return (
    <div className={styles.slot} style={{ "--held": `${held ?? 0}px` } as CSSProperties}>
      {open && <div className={styles.veil} onClick={fold} />}
      <div
        ref={note}
        className={styles.note}
        data-open={open || undefined}
        onKeyDown={onKeyDown}
      >
        <div ref={sentence} className={styles.sentence}>
          <CriteriaSentence value={value} onValueChange={onValueChange} />
        </div>
        <strong className={styles.title} aria-hidden="true">
          {fitText(count)}
        </strong>
        <ul className={styles.brief} aria-label="Your home">
          {[value.home, value.household, value.away].map((answer) => (
            <li key={answer}>
              <span className={styles.doodle}>
                <Sticker name={LOOKS[answer].sticker} sizes="3rem" />
              </span>
              {LOOKS[answer].brief}
            </li>
          ))}
        </ul>
        <div className={styles.foot}>
          <button
            ref={change}
            type="button"
            className={styles.change}
            aria-expanded={open}
            aria-label="Change your answers"
            onClick={unfold}
          >
            Change
          </button>
          <div className={styles.status}>{status}</div>
          {count > 0 && (
            <span className={styles.all}>
              <Action href={href} size="small">
                See them all
              </Action>
            </span>
          )}
          <span className={styles.done}>
            <Action emphasis="hero" size="small" onClick={fold}>
              Done
            </Action>
          </span>
        </div>
      </div>
    </div>
  );
}
