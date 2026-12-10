"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { MAX_RADIUS_KM } from "@/domain/matching/criteria";
import { presets } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { Range } from "@/ui/system/primitives/Range/Range";
import { radiusRange } from "./radiusRange";
import styles from "./DistanceDial.module.css";

/** How far a radius feels, from a stroll to most of the city. */
function feel(km: number): string {
  if (km <= 2) return "A short walk";
  if (km <= 8) return "A quick ride";
  if (km <= 18) return "Across town";
  return "Most of the city";
}

/**
 * Distance as one slider under a big kilometre readout that springs as it
 * changes. The readout follows the drag; on release the drag hands over to
 * the filter value, which the caller updates at once (optimistically).
 * @param value the chosen radius, or undefined for any distance
 * @param onCommit called with the radius once the slider is let go
 */
export function DistanceDial({
  value,
  onCommit,
}: Readonly<{ value: number | undefined; onCommit: (km: number) => void }>) {
  const [draft, setDraft] = useState<number | null>(null);
  const km = draft ?? value ?? MAX_RADIUS_KM;
  const readout = useRef<HTMLOutputElement>(null);
  const motion = useMotionScope();

  useLayoutEffect(() => {
    if (readout.current) motion.play(readout.current, presets.bump);
  }, [km, motion]);

  return (
    <>
      <output ref={readout} className={styles.km} aria-live="polite">
        {value === undefined && draft === null ? "Any" : km}
        <small>km</small>
      </output>
      <span className={styles.feel}>{feel(km)}</span>
      <div className={styles.slider}>
        <Range
          {...radiusRange}
          value={km}
          onValueChange={setDraft}
          onValueCommit={(next) => {
            setDraft(null);
            onCommit(next);
          }}
        />
      </div>
    </>
  );
}
