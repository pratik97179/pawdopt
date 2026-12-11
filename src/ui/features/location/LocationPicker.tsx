"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Place } from "@/domain/matching/criteria";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useScrollLock } from "@/ui/system/foundations/behaviours/useScrollLock";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import { LocationCard } from "./LocationCard";
import { growFrom, presets, shrinkInto } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";
import { useLocateOnArrival } from "./useLocateOnArrival";
import styles from "./LocationPicker.module.css";

/** How far the card's frame sits outside the pill it grows from, in rem. */
const FRAME_REM = 0.5;
const EDGE_REM = 1;

type Patch = Readonly<{ place?: Place | undefined; radiusKm?: number }>;

/**
 * The home page's location pill. On arrival it asks for the adopter's
 * position and names it; clicking it grows a card for searching an area and
 * setting how far to look. Closing is immediate: the pill is back at once and
 * the card shrinks into it, fading, while its contents sink away.
 * @param place the chosen place, or null
 * @param radiusKm the chosen radius
 * @param onChange called with the place or radius the adopter changed
 */
export function LocationPicker({
  place,
  radiusKm,
  onChange,
}: Readonly<{
  place: Place | null;
  radiusKm: number;
  onChange: (patch: Patch) => void;
}>) {
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const motion = useMotionScope();
  const { mounted, leaving } = usePresence(open, () => {
    const el = card.current;
    if (!el || !pill.current) return Promise.resolve();
    return Promise.all([
      motion.run(el, shrinkInto(pill.current.getBoundingClientRect())),
      motion.run(el, presets.fadeOut),
      motion.stagger([...el.children], presets.sink, { step: "tight" }),
      scrim.current ? motion.run(scrim.current, presets.fadeOut) : null,
    ]);
  });
  const layer = { ...useTopLayer(mounted), inert: leaving };
  const locating = useLocateOnArrival(place !== null, (found) =>
    onChange({ place: found }),
  );

  const label = locating
    ? "Finding you…"
    : (place?.name ?? "Select a location");

  useLayoutEffect(() => {
    if (!open) return;
    const el = card.current!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const from = pill.current!.getBoundingClientRect();
    const edge = EDGE_REM * rem;
    const left = Math.min(from.left - FRAME_REM * rem, innerWidth - edge - el.offsetWidth);
    const top = Math.min(from.top - FRAME_REM * rem, innerHeight - edge - el.offsetHeight);
    el.style.left = `${Math.max(edge, left)}px`;
    el.style.top = `${Math.max(edge, top)}px`;
    motion.play(el, growFrom(from));
    motion.play(el, presets.fadeIn);
    if (scrim.current) motion.play(scrim.current, presets.fadeIn);
    void motion.stagger([...el.children], presets.rise, { step: "tight" });
  }, [open]);

  useDismiss(open, { on: ["escape", "outside"], inside: [card, pill], onDismiss: () => setOpen(false) });
  useFocusScope(card, open, {
    initial: () => card.current?.querySelector("input"),
    restore: () => pill.current,
  });
  useScrollLock(open);

  return (
    <div className={styles.picker}>
      <button
        ref={pill}
        type="button"
        className={styles.chip}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Location: ${label}`}
        data-open={open || undefined}
        data-locating={locating || undefined}
        onClick={() => setOpen(true)}
      >
        <Icon name="pin" size={16} />
        <span className={styles.label}>{label}</span>
        <Icon name="chevron-down" size={14} />
      </button>
      {mounted
        ? createPortal(
            <div {...layer}>
              <div className={styles.picker}>
                <div ref={scrim} className={styles.scrim} />
                <LocationCard
                  ref={card}
                  place={place}
                  radiusKm={radiusKm}
                  onPlace={(next) => onChange({ place: next })}
                  onRadius={(km) => onChange({ radiusKm: km })}
                  onClear={() => onChange({ place: undefined })}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
