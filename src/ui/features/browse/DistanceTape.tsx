"use client";

import { useState } from "react";
import { TapeMeasure } from "@/ui/system/primitives/TapeMeasure/TapeMeasure";
import styles from "./DistanceTape.module.css";
import { radiusRange } from "./radiusRange";

/** How far a radius feels, from a stroll to most of the city. */
function feel(km: number): string {
  if (km <= 2) return "a short walk";
  if (km <= 8) return "a quick ride";
  if (km <= 18) return "across town";
  return "most of the city";
}

/**
 * Distance as a tape measure lying on a torn note, under the distance in words.
 * The words follow the pull; on release they hand over to the filter value,
 * which the caller updates at once (optimistically).
 * @param value the chosen radius, or undefined for any distance
 * @param onCommit called with the radius once a pulled tape is let go
 */
export function DistanceTape({
  value,
  onCommit,
}: Readonly<{ value: number | undefined; onCommit: (km: number) => void }>) {
  const [draft, setDraft] = useState<number | null>(null);
  const picked = draft ?? value;

  return (
    <div className={styles.note}>
      <output className={styles.readout} aria-live="polite">
        <b>{picked === undefined ? "Any distance" : radiusRange.format(picked)}</b>
        <span>{picked === undefined ? "near or far" : feel(picked)}</span>
      </output>
      <TapeMeasure
        {...radiusRange}
        value={picked ?? radiusRange.max}
        onValueChange={setDraft}
        onValueCommit={(next) => {
          // Leaving an untouched tape also commits, which must not turn "any" into a radius.
          if (draft === null) return;
          setDraft(null);
          onCommit(next);
        }}
      />
    </div>
  );
}
