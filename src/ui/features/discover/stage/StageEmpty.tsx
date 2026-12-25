import { useEffect, useRef } from "react";
import type { MatchSelection } from "@/domain/matching/criteria";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import type { LoosenSuggestion } from "../criteriaResult";
import styles from "./StageEmpty.module.css";

/**
 * The pet's place with none left to show.
 * @param passed whether the adopter passed on pets that fit
 */
export function EmptySpot({ passed }: Readonly<{ passed: boolean }>) {
  return (
    <div className={styles.animal}>
      <Sticker name={passed ? "calm" : "curious"} sizes="24rem" />
    </div>
  );
}

/**
 * Why no pet is there and the single way forward. Takes the focus if the button that sent
 * the last pet away had it.
 * @param hidden how many fitting pets were passed on
 * @param loosen the one change that would give matches, if any
 * @param onLoosen called when that change is chosen
 */
export function EmptyWords({
  hidden,
  loosen,
  onLoosen,
}: Readonly<{
  hidden: number;
  loosen: LoosenSuggestion | null;
  onLoosen: (selection: MatchSelection) => void;
}>) {
  const words = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement !== document.body) return;
    words.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, []);
  const passed = hidden > 0;
  return (
    <div ref={words} className={styles.words} data-clear>
      <h2>{passed ? "You've seen everyone who fits" : "No pets fit all of that yet"}</h2>
      <p>
        {passed
          ? `You passed on ${hidden} ${hidden === 1 ? "pet" : "pets"}. New pets join every week.`
          : "Try 'a few hours' or a wider area."}
      </p>
      {loosen && !passed ? (
        <Action onClick={() => onLoosen(loosen.selection)}>{loosen.label}</Action>
      ) : (
        <Action href="/pets">Browse every pet</Action>
      )}
    </div>
  );
}
