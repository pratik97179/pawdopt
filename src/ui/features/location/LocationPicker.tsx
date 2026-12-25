"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Place } from "@/domain/matching/criteria";
import { Action } from "@/ui/system/primitives/Action/Action";
import { useDismiss } from "@/ui/system/foundations/behaviours/useDismiss";
import { useFocusScope } from "@/ui/system/foundations/behaviours/useFocusScope";
import { useScrollLock } from "@/ui/system/foundations/behaviours/useScrollLock";
import { useTopLayer } from "@/ui/system/foundations/behaviours/useTopLayer";
import { LocationCard } from "./LocationCard";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { usePresence } from "@/ui/system/foundations/motion/usePresence";
import { fadeIn, fadeOut, foldUp, unfold } from "./mapMotion";
import styles from "./LocationPicker.module.css";

/** How far the map reaches past the sticker it unfolds from, in rem. */
const FRAME_REM = 1.25;
const EDGE_REM = 1;
/** Room left for the page's header where the screen is tall enough, in rem. */
const HEADER_REM = 4.6;

type Patch = Readonly<{ place?: Place | undefined; radiusKm?: number }>;

/**
 * The location sticker. Clicking it unfolds a street map for searching an
 * area and setting how far to look. Closing is immediate: the sticker is back
 * at once while the map folds up into it.
 * @param place the chosen place, or null
 * @param radiusKm the chosen radius
 * @param locating whether the adopter's position is still being looked up
 * @param onChange called with the place or radius the adopter changed
 * @param className look of the trigger, when `children` draws it
 * @param children draws the trigger from the place's name; a sticker with the name by default
 */
export function LocationPicker({
  place,
  radiusKm,
  locating,
  onChange,
  className,
  children,
}: Readonly<{
  place: Place | null;
  radiusKm: number;
  locating: boolean;
  onChange: (patch: Patch) => void;
  className?: string;
  children?: (label: string) => ReactNode;
}>) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const motion = useMotionScope();
  const { mounted, leaving } = usePresence(open, () => {
    const el = card.current;
    if (!el) return Promise.resolve();
    return Promise.all([
      motion.run(el, foldUp),
      motion.run(el, fadeOut),
      scrim.current ? motion.run(scrim.current, fadeOut) : null,
    ]);
  });
  const layer = { ...useTopLayer(mounted), inert: leaving };
  const label = locating
    ? "Finding you…"
    : (place?.name ?? "Select a location");

  useLayoutEffect(() => {
    if (!open) return;
    const el = card.current!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const from = trigger.current!.getBoundingClientRect();
    const edge = EDGE_REM * rem;
    const left = Math.min(from.left - FRAME_REM * rem, innerWidth - edge - el.offsetWidth);
    const top = Math.min(
      Math.max(from.top - FRAME_REM * rem, HEADER_REM * rem),
      innerHeight - edge - el.offsetHeight,
    );
    el.style.left = `${Math.max(edge, left)}px`;
    el.style.top = `${Math.max(edge, top)}px`;
    el.style.transformOrigin = `${from.left + from.width / 2 - el.offsetLeft}px ${from.top + from.height / 2 - el.offsetTop}px`;
    motion.play(el, unfold);
    motion.play(el, fadeIn);
    if (scrim.current) motion.play(scrim.current, fadeIn);
  }, [open]);

  useDismiss(open, { on: ["escape", "outside"], inside: [card, trigger], onDismiss: () => setOpen(false) });
  useFocusScope(card, open, {
    initial: () => card.current?.querySelector("input"),
    restore: () => trigger.current,
  });
  useScrollLock(open);

  const opener = {
    ref: trigger,
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-label": `Location: ${label}`,
    "data-open": open || undefined,
    "data-locating": locating || undefined,
    onClick: () => setOpen(true),
  } as const;

  return (
    <div className={styles.picker}>
      {children ? (
        <button {...opener} type="button" className={className}>
          {children(label)}
        </button>
      ) : (
        <Action {...opener} size="small" tint="sky" sticker="place">
          <span className={styles.label}>{label}</span>
        </Action>
      )}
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
                  onDone={() => setOpen(false)}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
