"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * Where a floating element sits against its trigger.
 * `over` lays it exactly on the trigger, as a stand-in drawn above a halo.
 * `below` puts it under the trigger, start- or centre-aligned, flipped above
 * when only that side has room, and kept `edge` rem inside the viewport, over
 * the trigger if neither side has.
 * `middle` ignores the trigger and centres it in the viewport.
 */
export type Placement = Readonly<
  | { side: "over" }
  | { side: "middle" }
  | { side: "below"; align: "start" | "center"; gap: number; edge: number }
>;

type Point = Readonly<{ x: number; y: number }>;

function locate(anchor: DOMRect, floating: HTMLElement, placement: Placement, rem: number): Point {
  if (placement.side === "over") return { x: anchor.left, y: anchor.top };
  const width = floating.offsetWidth;
  const height = floating.offsetHeight;
  if (placement.side === "middle")
    return { x: (innerWidth - width) / 2, y: Math.max(0, (innerHeight - height) / 2) };
  const edge = placement.edge * rem;
  const gap = placement.gap * rem;
  const start =
    placement.align === "center" ? anchor.left + anchor.width / 2 - width / 2 : anchor.left;
  const below = anchor.bottom + gap;
  const above = anchor.top - gap - height;
  const lowest = innerHeight - edge - height;
  return {
    x: Math.max(edge, Math.min(start, innerWidth - edge - width)),
    y: below > lowest && above >= edge ? above : Math.max(edge, Math.min(below, lowest)),
  };
}

/**
 * Keeps a fixed-position element attached to its trigger while active. The
 * trigger is re-measured every frame, because reflow (text changing, a line
 * wrapping, a size morph) moves it without any event. The element is placed
 * with `translate`, so motion that owns `transform` is never overwritten.
 * Its stylesheet sets `position: fixed; left: 0; top: 0`.
 * Declare it before effects that measure the element, so they see it placed.
 * Pass a module-level placement so its identity stays stable across renders.
 * @param trigger the element to follow
 * @param floating the element to place
 * @param placement where it sits against the trigger
 * @param active whether both are mounted and should stay attached
 */
export function useAnchor(
  trigger: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  placement: Placement,
  active: boolean,
) {
  useLayoutEffect(() => {
    if (!active) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let placed = "";
    let frame = 0;
    const place = () => {
      const from = trigger.current;
      const el = floating.current;
      if (!from || !el) return;
      const { x, y } = locate(from.getBoundingClientRect(), el, placement, rem);
      const at = `${x}px ${y}px`;
      if (at === placed) return;
      placed = at;
      el.style.translate = at;
    };
    const follow = () => {
      place();
      frame = requestAnimationFrame(follow);
    };
    place();
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [active, trigger, floating, placement]);
}
