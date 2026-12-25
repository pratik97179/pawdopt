"use client";

import { useId } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import ask from "./ask.module.css";
import styles from "./PawScale.module.css";

const HALF_HOURS = [1, 2, 3, 4, 5, 6];

/** "30 minutes", "1 hour", "1½ hours". */
function spoken(hours: number): string {
  if (hours === 0) return "None";
  if (hours === 0.5) return "30 minutes";
  const whole = Math.floor(hours);
  return `${whole}${hours > whole ? "½" : ""} ${hours === 1 ? "hour" : "hours"}`;
}

/**
 * Time spent walking and playing, half an hour a paw: tapping one fills up to it.
 * @param question asked above the paws, followed by the answer
 * @param hours the answer, in half hours
 */
export function PawScale({
  question,
  hours,
  onHoursChange,
}: Readonly<{
  question: string;
  hours: number;
  onHoursChange: (hours: number) => void;
}>) {
  const id = useId();
  const radio = (value: number) => (
    <input
      type="radio"
      name={id}
      aria-label={spoken(value)}
      checked={value === hours}
      onChange={() => onHoursChange(value)}
    />
  );
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <span className={ask.question}>
        <span id={id}>{question}</span>: <b>{spoken(hours)}</b>
      </span>
      <div className={styles.paws}>
        <label className={styles.none} data-on={hours === 0 || undefined}>
          {radio(0)}
          <span aria-hidden="true">None</span>
        </label>
        {HALF_HOURS.map((half) => (
          <label
            key={half}
            className={styles.paw}
            data-on={half / 2 <= hours || undefined}
          >
            {radio(half / 2)}
            <Icon name="paw" size={30} />
          </label>
        ))}
      </div>
    </div>
  );
}
