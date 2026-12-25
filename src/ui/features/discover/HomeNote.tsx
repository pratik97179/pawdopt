"use client";

import type { ReactNode } from "react";
import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Count } from "@/ui/system/primitives/Count/Count";
import { CriteriaSentence } from "./CriteriaSentence";
import styles from "./HomeNote.module.css";
import { HomeScene } from "./HomeScene";

/**
 * The torn note about the adopter's home, with a link to every fitting pet stuck on it. The home
 * is told as a sentence, or on a phone drawn as a scene, and each answer is changed where it is.
 * @param value current answers
 * @param onValueChange called with the one answer that changed
 * @param count how many pets fit
 * @param status the live count, announced when it changes
 * @param href where every fitting pet is listed
 */
export function HomeNote({
  value,
  onValueChange,
  count,
  status,
  href,
}: Readonly<{
  value: CriteriaAnswers;
  onValueChange: (patch: Partial<CriteriaAnswers>) => void;
  count: number;
  status: ReactNode;
  href: string;
}>) {
  return (
    <div className={styles.note}>
      <div className={styles.sentence}>
        <CriteriaSentence value={value} onValueChange={onValueChange} />
      </div>
      <div className={styles.scene}>
        <HomeScene value={value} onValueChange={onValueChange} />
      </div>
      {status}
      {count > 0 && (
        <div className={styles.all}>
          <Action href={href} size="small">
            See{" "}
            <b className={styles.count}>
              <Count value={count} />
            </b>{" "}
            {count === 1 ? "pet" : "pets"}
          </Action>
        </div>
      )}
    </div>
  );
}
