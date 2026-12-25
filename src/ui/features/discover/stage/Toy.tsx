"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import styles from "./Cabinet.module.css";
import { CORNER_WIDTH, OUT_SCALE, type Spot, type TOYS } from "./toys";

const ARROWS: Readonly<Record<string, Spot>> = {
  ArrowLeft: { x: -24, y: 0 },
  ArrowRight: { x: 24, y: 0 },
  ArrowUp: { x: 0, y: -24 },
  ArrowDown: { x: 0, y: 24 },
};
/** Pointer travel that turns a press into a drag, in px. */
const DRAG_PX = 4;

/** A length in the cabinet's own units. */
const onShelf = (n: number) => `calc(${n} * var(--c))`;

type Held = Readonly<{ x: number; y: number; from: Spot; unit: number }>;

/**
 * A toy sticker that is dragged, or moved with the arrow keys, off its shelf onto the board.
 * @param toy which toy, and where its shelf is
 * @param spot where it lies away from the shelf, or null when it stands on it
 * @param corner the cabinet's corner, which says how large a unit is
 * @param onDrop called with where it was let go, or null to put it back, and where that is on screen
 */
export function Toy({
  toy,
  spot,
  corner,
  onDrop,
}: Readonly<{
  toy: (typeof TOYS)[number];
  spot: Spot | null;
  corner: RefObject<HTMLElement | null>;
  onDrop: (spot: Spot | null, at: Readonly<{ x: number; y: number }>) => void;
}>) {
  const [moving, setMoving] = useState<Spot | null>(null);
  const [dragged, setDragged] = useState(false);
  const held = useRef<Held | null>(null);
  const at = moving ?? spot;

  const grab = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current = {
      x: event.clientX,
      y: event.clientY,
      from: at ?? { x: 0, y: 0 },
      unit: corner.current!.offsetWidth / CORNER_WIDTH,
    };
  };
  const drag = (event: PointerEvent) => {
    if (!held.current) return;
    const { x, y, from, unit } = held.current;
    const [dx, dy] = [event.clientX - x, event.clientY - y];
    if (!dragged && Math.hypot(dx, dy) < DRAG_PX) return;
    setDragged(true);
    setMoving({ x: from.x + dx / unit, y: from.y + dy / unit });
  };
  const release = (event: PointerEvent) => {
    held.current = null;
    if (dragged) onDrop(moving, { x: event.clientX, y: event.clientY });
    setDragged(false);
    setMoving(null);
  };
  const nudge = (event: KeyboardEvent<HTMLButtonElement>) => {
    const by = ARROWS[event.key];
    if (by) {
      event.preventDefault();
      setMoving({ x: (at?.x ?? 0) + by.x, y: (at?.y ?? 0) + by.y });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      setMoving(null);
      onDrop(null, { x: 0, y: 0 });
    }
  };

  const place = {
    left: onShelf(toy.x),
    top: onShelf(toy.y),
    "--x": at ? onShelf(at.x) : undefined,
    "--y": at ? onShelf(at.y) : undefined,
    "--grown": OUT_SCALE,
  } as CSSProperties;

  return (
    <button
      type="button"
      className={styles.toy}
      style={place}
      data-raises={at ? undefined : true}
      data-out={at ? true : undefined}
      data-held={dragged || undefined}
      aria-label={`${toy.name} sticker. Arrow keys move it, Delete puts it back`}
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={nudge}
      onBlur={(event) => {
        if (!moving || dragged) return;
        const box = event.currentTarget.getBoundingClientRect();
        onDrop(moving, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
        setMoving(null);
      }}
    >
      <span className={styles.art} style={{ backgroundImage: `url(/stage/${toy.id}.webp)` }} />
    </button>
  );
}
