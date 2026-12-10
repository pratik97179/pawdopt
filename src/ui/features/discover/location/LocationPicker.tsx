"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Place } from "@/domain/matching/criteria";
import { Icon } from "@/ui/design-system/icons/Icon";
import { LocationCard } from "./LocationCard";
import { growFrom, presets, shrinkInto } from "@/ui/system/foundations/motion/presets";
import { useMotionScope } from "@/ui/system/foundations/motion/scope";
import { useLocateOnArrival } from "./useLocateOnArrival";
import styles from "./LocationPicker.module.css";

/** How far the card's frame sits outside the pill it grows from, in rem. */
const FRAME_REM = 0.5;
const EDGE_REM = 1;

type Patch = Readonly<{ place?: Place | undefined; radiusKm?: number }>;

/**
 * The home page's location pill. On arrival it asks for the adopter's
 * position and names it; clicking it grows a card for searching an area and
 * setting how far to look.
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
  const closing = useRef(false);
  const motion = useMotionScope();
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
    void motion.stagger([...el.children], presets.rise, { step: "tight" });
    el.querySelector("input")?.focus({ preventScroll: true });
  }, [open]);

  const close = async () => {
    if (!card.current || !pill.current || closing.current) return;
    closing.current = true;
    const done = await motion.run(card.current, shrinkInto(pill.current.getBoundingClientRect()));
    closing.current = false;
    if (!done) return;
    setOpen(false);
    pill.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") void close();
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Node;
      if (!card.current?.contains(target) && target !== pill.current) void close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  });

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
      {open
        ? createPortal(
            <div className={styles.picker}>
              <div className={styles.scrim} onClick={() => void close()} />
              <LocationCard
                ref={card}
                place={place}
                radiusKm={radiusKm}
                onPlace={(next) => onChange({ place: next })}
                onRadius={(km) => onChange({ radiusKm: km })}
                onClear={() => onChange({ place: undefined })}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
