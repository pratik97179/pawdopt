"use client";

import type { CSSProperties } from "react";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import type { IconName } from "@/ui/system/primitives/Icon/names";
import ask from "./ask.module.css";
import styles from "./StampChoice.module.css";

export type Stamp<K extends string> = Readonly<{
  key: K;
  label: string;
  icon: IconName;
  /** The face's colour and lean once the stamp is on. */
  ink: string;
  turn: string;
}>;

/**
 * Facts about a pet as postage stamps: pale until tapped, then coloured and
 * postmarked "Yes". Each one is a checkbox underneath.
 * @param legend says what tapping means
 * @param values which stamps are on
 * @param onToggle called with the stamp tapped and whether it is now on
 */
export function StampChoice<K extends string>({
  legend,
  stamps,
  values,
  onToggle,
}: Readonly<{
  legend: string;
  stamps: readonly Stamp<K>[];
  values: Readonly<Record<K, boolean>>;
  onToggle: (key: K, on: boolean) => void;
}>) {
  return (
    <fieldset className={styles.sheet}>
      <legend className={ask.question}>{legend}</legend>
      <div className={styles.stamps}>
        {stamps.map(({ key, label, icon, ink, turn }) => (
          <label
            key={key}
            className={styles.stamp}
            style={{ "--ink": ink, "--turn": turn } as CSSProperties}
          >
            <input
              type="checkbox"
              checked={values[key]}
              onChange={(event) => onToggle(key, event.currentTarget.checked)}
            />
            <span className={styles.paper}>
              <span className={styles.face}>
                <Icon name={icon} size={28} />
              </span>
              <span className={styles.name}>{label}</span>
            </span>
            <span className={styles.postmark} aria-hidden="true">
              Yes
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
