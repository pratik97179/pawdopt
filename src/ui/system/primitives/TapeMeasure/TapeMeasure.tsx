"use client";

import type { CSSProperties } from "react";
import { Sticker } from "../Sticker/Sticker";
import styles from "./TapeMeasure.module.css";

/**
 * A length set by pulling a tape measure out of its case. A native
 * `<input type="range">` lies over the tape and carries pointer, keyboard and
 * assistive-tech behaviour; the drawn hook sits where its thumb is.
 * @param label accessible name
 * @param max the whole length of the tape, which starts at 0
 * @param value how far it is pulled out
 * @param marks lengths printed on the tape
 * @param onValueChange every step while pulling, and each key press
 * @param onValueCommit when it is let go, and after each key press
 * @param format turns a value into words for aria-valuetext
 */
export function TapeMeasure({
  label,
  max,
  value,
  marks,
  onValueChange,
  onValueCommit,
  format = String,
}: Readonly<{
  label: string;
  max: number;
  value: number;
  marks: readonly number[];
  onValueChange: (value: number) => void;
  onValueCommit: (value: number) => void;
  format?: (value: number) => string;
}>) {
  const commit = (input: HTMLInputElement) => onValueCommit(Number(input.value));
  return (
    <div
      className={styles.tape}
      style={{ "--out": value / max, "--steps": max } as CSSProperties}
    >
      <span className={styles.case}>
        <Sticker name="tape-case" sizes="4rem" />
      </span>
      <div className={styles.rail}>
        <div className={styles.pulled}>
          <div className={styles.blade}>
            {marks.map((at) => (
              <span
                key={at}
                className={styles.mark}
                style={{ "--at": at / max } as CSSProperties}
              >
                {at}
              </span>
            ))}
          </div>
        </div>
        <input
          type="range"
          className={styles.input}
          min={0}
          max={max}
          step={1}
          value={value}
          aria-label={label}
          aria-valuetext={format(value)}
          onChange={(event) => onValueChange(Number(event.target.value))}
          onPointerUp={(event) => commit(event.currentTarget)}
          onKeyUp={(event) => commit(event.currentTarget)}
          onBlur={(event) => commit(event.currentTarget)}
        />
        <span className={styles.hook} />
      </div>
    </div>
  );
}
