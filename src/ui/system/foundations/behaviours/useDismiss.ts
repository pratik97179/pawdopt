"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** What can dismiss an overlay. Each is opt-in. */
export type DismissReason = "escape" | "tab" | "outside" | "scroll" | "resize";

type Options = Readonly<{
  /** the reasons that dismiss it */
  on: readonly DismissReason[];
  /** elements a press or focus may land in without dismissing */
  inside?: readonly RefObject<HTMLElement | null>[];
  /** called with why, and the event, so a caller can steer focus (Tab) */
  onDismiss: (reason: DismissReason, event: Event) => void;
}>;

/**
 * Dismisses an overlay on the chosen reasons while it is active. Outside
 * means a press, or focus arriving, anywhere not inside the given elements.
 * Scroll means the page scrolling, not a list inside the overlay. It never
 * relies on native light dismiss, so every overlay behaves the same.
 * @param active whether the overlay is open
 * @param options reasons, inside elements and the handler
 */
export function useDismiss(active: boolean, { on, inside = [], onDismiss }: Options) {
  const latest = useRef({ on, inside, onDismiss });
  useLayoutEffect(() => {
    latest.current = { on, inside, onDismiss };
  });

  useEffect(() => {
    if (!active) return;
    const wants = (reason: DismissReason) => latest.current.on.includes(reason);
    const dismiss = (reason: DismissReason, event: Event) => {
      if (wants(reason)) latest.current.onDismiss(reason, event);
    };
    const within = (target: EventTarget | null) =>
      target instanceof Node &&
      latest.current.inside.some((ref) => ref.current?.contains(target));

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss("escape", event);
      else if (event.key === "Tab") dismiss("tab", event);
    };
    const onOutside = (event: Event) => {
      if (!within(event.target)) dismiss("outside", event);
    };
    const onScroll = (event: Event) => dismiss("scroll", event);
    const onResize = (event: Event) => dismiss("resize", event);

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("focusin", onOutside);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("focusin", onOutside);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, [active]);
}
